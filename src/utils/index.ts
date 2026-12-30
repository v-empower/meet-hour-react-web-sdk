/**
 * Returns the complete room name
 *
 * @param {string} roomName
 * @param {string} tenant
 * @returns {string} the complete room name
 */
export const getRoomName = (
        roomName: string,
        tenant?: string
): string => {
    if (tenant) {
        return `${tenant}/${roomName}`;
    }

    return roomName;
};

/**
 * Returns the appId or tenant value
 *
 * @param {string} roomName
 * @returns {string|undefined}
 */
export const getAppId = (roomName: string): string | undefined => {
    const roomParts = roomName.split('/');

    if (roomParts.length <= 1) {
        return;
    }

    return roomParts[0];
};

let instancesCounter = 0;

/**
 * Generates an unique id
 * @param {string} prefix
 * @returns {string} the component id
 */
export const generateComponentId = (
        prefix: string
): string => `${prefix}-${instancesCounter++}`;

/**
 * Adds the theme settings to the interface config overrides: `DEFAULT_THEME_MODE`,
 * `DISABLE_THEME_MODE` and `applyMeetingSettings: true` (the conference only honours the
 * theme keys with it). An `applyMeetingSettings` already in `overwrite` wins; the theme props win
 * over theme keys in `overwrite`.
 *
 * @param {Object} overwrite - interfaceConfigOverwrite.
 * @param {string} themeMode - 'light' | 'dark' | 'system'.
 * @param {boolean} disableThemeMode - Turn the light / dark switch off.
 * @returns {Object|undefined}
 */
export const buildInterfaceConfig = (
        overwrite?: object,
        themeMode?: string,
        disableThemeMode?: boolean
): object | undefined => {
    if (!themeMode && disableThemeMode === undefined) {
        return overwrite;
    }

    const config: Record<string, unknown> = {
        applyMeetingSettings: true,
        ...overwrite || {}
    };

    if (themeMode) {
        config.DEFAULT_THEME_MODE = themeMode;
    }
    if (disableThemeMode !== undefined) {
        config.DISABLE_THEME_MODE = disableThemeMode;
    }

    return config;
};
