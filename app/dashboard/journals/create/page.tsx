"use client";

import type { ChangeEvent, KeyboardEvent } from "react";

interface Profile {
  id: string;
  username: string;
  full_name?: string;
  bio?: string;
  avatar_url?: string;
  email: string;
  streak_count: number;
  last_streak_date: string | null;
  xp: number;
  created_at: string;
  updated_at: string;
}
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSupabase } from "@/components/supabase-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mic, Save, X } from "lucide-react";
import { motion } from "framer-motion";

interface JournalEntry {
  id: string;
  user_id: string;
  title: string;
  content: string;
  mood?: string;
  tags?: string[];
  is_private: boolean;
  created_at: string;
  updated_at: string;
}

export default function CreateJournalPage() {
  const { supabase, user } = useSupabase();
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();

  // Form state
  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [mood, setMood] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState<string>("");
  const [isPrivate, setIsPrivate] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);

  useEffect(() => {
    const ensureProfile = async () => {
      if (!user) return;

      try {
        // Check if profile exists
        const { data: profile, error: fetchError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (fetchError) {
          if (fetchError.code === "PGRST116") {
            // Profile doesn't exist, create it
            const { data: newProfile, error: createError } = await supabase
              .from("profiles")
              .insert({
                id: user.id,
                username: user.email?.split("@")[0], // Default username from email
                full_name: user.user_metadata?.full_name,
                avatar_url: user.user_metadata?.avatar_url,
                streak_count: 0,
                xp: 0,
              })
              .select()
              .single();

            if (createError) {
              console.error("Error creating profile:", createError);
              toast({
                title: "Error",
                description: "Failed to create user profile",
                variant: "destructive",
              });
            } else {
              console.log("Created new profile:", newProfile);
            }
          } else {
            console.error("Error fetching profile:", fetchError);
          }
        } else {
          console.log("Profile exists:", profile);
        }
      } catch (error) {
        console.error("Unexpected error:", error);
      }
    };

    ensureProfile();
  }, [user, supabase, toast]);

  useEffect(() => {
    // Check if there's a prompt in the URL
    const promptParam = searchParams.get("prompt");
    if (promptParam) {
      setContent(promptParam);
    }
  }, [searchParams]);

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Title required",
        description: "Please provide a title for your journal entry.",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Authentication error",
        description: "You must be logged in to create a journal entry.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // First ensure profile exists
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!profile) {
        throw new Error(
          "User profile not found. Please try refreshing the page."
        );
      }

      // Create the journal entry
      const { data, error } = await supabase
        .from("entries") // Changed from 'journals' to 'entries' to match our table name
        .insert({
          user_id: user.id,
          title: title.trim(),
          content: content.trim(),
          mood: mood || null,
          tags: tags.length > 0 ? tags : null,
          is_private: isPrivate,
        })
        .select()
        .single();

      if (error) {
        if (error.code === "23503") {
          throw new Error(
            "User authentication error. Please try logging out and back in."
          );
        } else if (error.code === "23502") {
          throw new Error("Missing required fields. Please check your input.");
        } else {
          console.error("Error creating journal:", error);
          throw new Error(error.message || "Error creating journal entry");
        }
      }

      if (!data) {
        throw new Error("No data returned from journal creation");
      }

      toast({
        title: "Success!",
        description: "Your journal entry has been saved.",
      });

      // Check if this is the user's first journal and award achievement
      const { count: journalCount, error: countError } = await supabase
        .from("journals")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);

      if (countError) {
        console.error("Error counting journals:", countError);
      } else if (journalCount === 1) {
        // This is their first journal entry
        const { error: badgeError } = await supabase
          .from("user_achievements")
          .insert({
            user_id: user.id,
            achievement_id: "first_journal",
            earned_at: new Date().toISOString(),
          });

        if (badgeError) {
          console.error("Error awarding first journal badge:", badgeError);
        } else {
          toast({
            title: "Achievement Unlocked! 🎉",
            description: "You've written your first journal entry!",
          });
        }
      }

      // Update streak and check for streak achievements
      await updateStreak();

      toast({
        title: "Journal saved",
        description: "Your journal entry has been saved successfully.",
      });

      router.push(`/dashboard/journals/${data.id}`);
    } catch (error: any) {
      console.error("Journal save error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to save journal entry",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateStreak = async (): Promise<void> => {
    if (!user) return;

    try {
      let { data: profile, error } = (await supabase
        .from("profiles")
        .select("id, streak_count, last_streak_date, xp")
        .eq("id", user.id)
        .single()) as { data: Profile | null; error: any };

      if (error) {
        if (error.code === "PGRST116") {
          // Profile doesn't exist, create it
          // Create new profile with initial streak of 1
          const { data: newProfile, error: createError } = (await supabase
            .from("profiles")
            .insert({
              id: user.id,
              streak_count: 1, // Start with 1 since they're writing their first journal
              last_streak_date: new Date().toISOString(),
              xp: 10, // Initial XP for starting their journal journey
            })
            .select()
            .single()) as { data: Profile | null; error: any };

          if (createError) {
            console.error("Error creating profile:", createError);
            return;
          }
          profile = newProfile;
        } else {
          console.error("Error fetching profile:", error);
          return;
        }
      }

      if (profile) {
        const today = new Date();
        const lastDate = profile.last_streak_date
          ? new Date(profile.last_streak_date)
          : null;

        // Check if last streak was yesterday or today
        let newStreakCount = profile.streak_count || 1; // Default to 1 if undefined

        if (!lastDate) {
          // First streak
          newStreakCount = 1;
        } else if (
          today.toDateString() === lastDate.toDateString() ||
          today.getDate() - lastDate.getDate() === 1
        ) {
          // Same day or consecutive day
          newStreakCount += 1;
        } else if (today.getDate() - lastDate.getDate() > 1) {
          // Streak broken
          newStreakCount = 1;
        }

        // Calculate XP gain (10 XP per entry, bonus for streaks)
        const streakBonus = Math.floor(newStreakCount / 5) * 5; // +5 bonus XP for every 5 days streak
        const xpGain = 10 + streakBonus;

        // Update streak and XP
        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            streak_count: newStreakCount,
            last_streak_date: today.toISOString(),
            xp: (profile.xp || 0) + xpGain,
          })
          .eq("id", user.id);

        if (updateError) {
          console.error("Error updating streak:", updateError);
        }
      }
    } catch (err) {
      console.error("Unexpected error updating streak:", err);
    }
  };

  const handleAddTag = (): void => {
    if (currentTag && !tags.includes(currentTag)) {
      setTags((prevTags: string[]) => [...prevTags, currentTag]);
      setCurrentTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string): void => {
    setTags((prevTags: string[]) =>
      prevTags.filter((tag) => tag !== tagToRemove)
    );
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter" && currentTag) {
      e.preventDefault();
      handleAddTag();
    }
  };

  const toggleVoiceRecording = (): void => {
    if (!isRecording) {
      // Check if browser supports speech recognition
      if (
        "webkitSpeechRecognition" in window ||
        "SpeechRecognition" in window
      ) {
        setIsRecording(true);

        // This is a simplified version - in a real app, you'd implement the actual speech recognition
        toast({
          title: "Voice recording started",
          description: "Speak clearly into your microphone.",
        });

        // Simulate speech recognition for demo purposes
        setTimeout(() => {
          setIsRecording(false);
          toast({
            title: "Voice recording ended",
            description: "Your speech has been converted to text.",
          });
          setContent(
            (prev: string) =>
              prev +
              " [Voice transcription would appear here in a real implementation]"
          );
        }, 3000);
      } else {
        toast({
          title: "Not supported",
          description: "Speech recognition is not supported in your browser.",
          variant: "destructive",
        });
      }
    } else {
      setIsRecording(false);
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">New Journal Entry</h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Journal"}
          </Button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Create a new journal entry</CardTitle>
            <CardDescription>
              Express your thoughts, feelings, and experiences.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Give your journal entry a title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="content">Content</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleVoiceRecording}
                  className={isRecording ? "bg-red-100 text-red-600" : ""}
                >
                  <Mic
                    className={`mr-2 h-4 w-4 ${
                      isRecording ? "animate-pulse text-red-600" : ""
                    }`}
                  />
                  {isRecording ? "Recording..." : "Voice Input"}
                </Button>
              </div>
              <Textarea
                id="content"
                placeholder="Write your thoughts here..."
                className="min-h-[200px]"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="mood">Mood</Label>
                <Select value={mood} onValueChange={setMood}>
                  <SelectTrigger id="mood">
                    <SelectValue placeholder="How are you feeling?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="happy">Happy 😊</SelectItem>
                    <SelectItem value="sad">Sad 😢</SelectItem>
                    <SelectItem value="angry">Angry 😠</SelectItem>
                    <SelectItem value="excited">Excited 🤩</SelectItem>
                    <SelectItem value="calm">Calm 😌</SelectItem>
                    <SelectItem value="anxious">Anxious 😰</SelectItem>
                    <SelectItem value="neutral">Neutral 😐</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="privacy">Privacy</Label>
                <Select
                  value={isPrivate ? "private" : "public"}
                  onValueChange={(value) => setIsPrivate(value === "private")}
                >
                  <SelectTrigger id="privacy">
                    <SelectValue placeholder="Select privacy setting" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="public">Public</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <div className="flex space-x-2">
                <Input
                  id="tags"
                  placeholder="Add tags"
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <Button
                  type="button"
                  onClick={handleAddTag}
                  variant="secondary"
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {tags.map((tag, index) => (
                  <div
                    key={index}
                    className="flex items-center rounded-full bg-secondary px-3 py-1 text-sm"
                  >
                    {tag}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-1 h-5 w-5 rounded-full p-0"
                      onClick={() => handleRemoveTag(tag)}
                    >
                      <X className="h-3 w-3" />
                      <span className="sr-only">Remove {tag} tag</span>
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              <Save className="mr-2 h-4 w-4" />
              {loading ? "Saving..." : "Save Journal"}
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
