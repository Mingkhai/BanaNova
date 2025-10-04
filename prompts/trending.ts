import { EditMode } from '../types';

export interface TrendingPrompt {
    title: string;
    prompt: string;
    imageUrl: string;
    mode: EditMode;
}

export const TRENDING_PROMPTS: TrendingPrompt[] = [
    {
        title: 'Cyberpunk City',
        prompt: 'Cyberpunk cityscape at night, neon lights reflecting off rain-soaked streets, futuristic skyscrapers with digital billboards, cinematic, 8k',
        imageUrl: 'https://source.unsplash.com/random/500x500/?cyberpunk,city',
        mode: EditMode.ChangeBackground,
    },
    {
        title: 'Surreal Dreamscape',
        prompt: 'Surreal dreamscape with melting clocks, floating islands, and distorted landscapes under a pink sky, inspired by Salvador Dali, high detail',
        imageUrl: 'https://source.unsplash.com/random/500x500/?surreal,dream',
        mode: EditMode.ChangeBackground,
    },
    {
        title: 'Mythical Dragon',
        prompt: 'A majestic mythical dragon made of molten lava and obsidian, flying over a burning forest under a stormy sky, fantasy art, cinematic lighting',
        imageUrl: 'https://source.unsplash.com/random/500x500/?fantasy,dragon',
        mode: EditMode.AddObject,
    },
    {
        title: 'Alien Planet',
        prompt: 'Sci-fi environment on an alien planet, with strange rock formations, glowing alien flora, and two suns setting in a vibrant sky, concept art, detailed',
        imageUrl: 'https://source.unsplash.com/random/500x500/?scifi,planet',
        mode: EditMode.ChangeBackground,
    },
    {
        title: 'Vintage Portrait',
        prompt: 'Vintage portrait of a Victorian-era woman with an elaborate hat, softly lit by candlelight, faded colors and textures for an old-time feel, realistic',
        imageUrl: 'https://source.unsplash.com/random/500x500/?vintage,portrait',
        mode: EditMode.CinematicFilter,
    },
    {
        title: 'Cosmic Abstract',
        prompt: 'Abstract art with swirling vibrant colors, cosmic dust, organic shapes, and dynamic flow, representing the chaos of a nebula, ethereal, 8k',
        imageUrl: 'https://source.unsplash.com/random/500x500/?abstract,galaxy',
        mode: EditMode.ChangeBackground,
    },
];