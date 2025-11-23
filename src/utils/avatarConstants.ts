/**
 * Avatar URLs for default user avatars
 * Add your avatar URLs to this array
 */
export const AVATAR_URLS: string[] = [
    "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/images/avatar_8.png",
    "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/images/avatar_7.png",
    "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/images/avatar_6.png",
    "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/images/avatar_5.png",
    "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/images/avatar_4.png",
    "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/images/avatar_3.png",
    "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/images/avatar_2.png",
];

/**
 * Gets a random avatar URL from the available avatars
 * @returns A random avatar URL, or a default fallback if no avatars are configured
 */
export const getRandomAvatar = (): string => {
    if (AVATAR_URLS.length === 0) {
        // Fallback to a default avatar if none are configured
        return "/avatar/default";
    }
    const randomIndex = Math.floor(Math.random() * AVATAR_URLS.length);
    return AVATAR_URLS[randomIndex];
};
