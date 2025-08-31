-- Create journals table
CREATE TABLE IF NOT EXISTS public.journals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    mood TEXT,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    is_private BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.journals ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own journals"
    ON public.journals
    FOR SELECT
    USING (
        auth.uid() = user_id
        OR (NOT is_private AND auth.role() = 'authenticated')
    );

CREATE POLICY "Users can create their own journals"
    ON public.journals
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own journals"
    ON public.journals
    FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own journals"
    ON public.journals
    FOR DELETE
    USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS journals_user_id_idx ON public.journals(user_id);
CREATE INDEX IF NOT EXISTS journals_created_at_idx ON public.journals(created_at);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_journals_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for timestamp
CREATE TRIGGER update_journals_timestamp
    BEFORE UPDATE ON public.journals
    FOR EACH ROW
    EXECUTE FUNCTION update_journals_updated_at();
