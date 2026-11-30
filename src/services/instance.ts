import PocketBase from 'pocketbase'

const { API_URL, API_USERNAME, API_PASSWORD, PB_BUILD_TOKEN } = import.meta.env;

let instancePromise: Promise<PocketBase> | null = null;

/**
 * Returns an authenticated PocketBase SDK instance.
 *
 * The auth request is awaited (and shared) so that no record request can
 * race out before the token is set - an unauthenticated request is either
 * rejected with a 403 or silently filtered to an empty list.
 *
 * @returns PocketBase
 */
export function getPocketbaseInstance(): Promise<PocketBase> {
    if (!instancePromise) {
        if (!API_URL || !API_USERNAME || !API_PASSWORD) {
            return Promise.reject(new Error(
                'PocketBase is not configured: API_URL, API_USERNAME and API_PASSWORD must be set ' +
                '(locally in .env, or in the Cloudflare Pages build environment).'
            ));
        }

        const instance = new PocketBase(API_URL);

        // Build-time requests from Cloudflare can be blocked by the zone's
        // country WAF rule, so tag them with a token the WAF skip rule matches.
        // This is server-side only; never prefix the variable with PUBLIC_.
        if (PB_BUILD_TOKEN) {
            instance.beforeSend = (url, options) => {
                options.headers = Object.assign({}, options.headers, {
                    'X-PB-Build-Token': PB_BUILD_TOKEN,
                });
                return { url, options };
            };
        }

        instancePromise = instance
            .collection('users')
            .authWithPassword(API_USERNAME, API_PASSWORD)
            .then(() => instance);
    }

    return instancePromise;
}
