import minimalistAvatar from '../assets/minimalist-avatar.png';

export const themes = {
    minimalist: {
        id: 'minimalist',
        name: '現代極簡 (Blue Professional)',
        colors: {
            primary: '#0088CC',      // Strong Professional Blue
            secondary: '#FFFFFF',    // White
            accent: '#005580',       // Darker Blue for accents
            highlight: '#E6F7FF',    // Very light blue for highlights
            text: '#333333',         // Dark Gray text
            background: '#F4F7F9',   // Very light blue-gray background
            error: '#D32F2F',
            buttonText: '#FFFFFF'
        },
        pattern: 'linear-gradient(135deg, #F4F7F9 25%, transparent 25%) -50px 0, linear-gradient(225deg, #F4F7F9 25%, transparent 25%) -50px 0, linear-gradient(315deg, #F4F7F9 25%, transparent 25%), linear-gradient(45deg, #F4F7F9 25%, transparent 25%)', // Subtle texture
        ladderLine: '#0088CC',
        decoration: minimalistAvatar
    },
    kawaii: {
        id: 'kawaii',
        name: '日系可愛',
        colors: {
            primary: '#FFB7B2',
            secondary: '#FFDAC1',
            accent: '#E2F0CB',
            highlight: '#B5EAD7',
            text: '#6B5B95',
            background: '#FDF9F3',
            error: '#FF6961',
            buttonText: '#6B5B95'
        },
        pattern: 'radial-gradient(#FFDAC1 1px, transparent 1px)',
        ladderLine: '#6B5B95',
        decoration: '🐱'
    }
};
