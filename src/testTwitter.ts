import connectionToDB from './connection';
import {request} from '@playwright/test';
import { Iparametrs } from './readParametrsFromFile';
import { Icookie } from './connection';
import { IrequestRespones } from './twitterRequest';

export interface Iobjectparametrs {
    proxy: {
        server: string,
        username: string,
        password: string
    }
    csrfToken: string | number,
    cookieHeader: string,
}

export default class checkTwitterAccount extends connectionToDB {
    public connection: any;
    public cookie: Icookie[];
    public allParametrs: Iparametrs[];
    public context: any;

    constructor() {
        super();
        this.cookie = [];
        this.allParametrs = [];
        this.context = 0;
    }

    async requestToDB() {
        let query = `
        USE twitterAccounts;
        SELECT * FROM twitterAccounts.parametrs;
        `
            try {
                let result = await this.connection.query(query);
                this.allParametrs = result[0][1];
            }
            catch(err: any) {
                console.log(err);
            }
    }

    async sendTestRequests() {
        for (let indexParametr = 0; indexParametr < this.allParametrs.length; indexParametr++) {
            let objectWithParametrs = await this.extractParametrs(this.allParametrs, indexParametr) as Iobjectparametrs;
            await this.makeContext(objectWithParametrs);
            await this.makeRequest('1424021093992574982', objectWithParametrs);
        }
    }

    async makeContext(objectWithParametrs: Iobjectparametrs) {
        this.context= await request.newContext({
            proxy : objectWithParametrs?.proxy,
            baseURL: 'https://x.com',
            extraHTTPHeaders: {
                'x-csrf-token': objectWithParametrs?.csrfToken as string,
                'x-twitter-active-user': 'yes',
                'x-twitter-auth-type': 'OAuth2Session',
                'x-twitter-client-language': 'en',
                'content-type': 'application/json',
                'cookie': objectWithParametrs?.cookieHeader as string
            }
      });
    }

    async makeRequest(userId: string | number, parametrs?: Iobjectparametrs) {
        //userId - restID, banner, entryId
        userId += '';
        const response = await this.context.get('/i/api/graphql/4QHbs4wmzgtU91f-t96_Eg/Following', {
            params: {
                variables: JSON.stringify({
                    userId: userId,
                    count: 20,
                    includePromotedContent: false
                }),
                features: JSON.stringify({
                    rweb_video_screen_enabled: false,
                    profile_label_improvements_pcf_label_in_post_enabled: true,
                    rweb_tipjar_consumption_enabled: true,
                    responsive_web_graphql_exclude_directive_enabled: true,
                    verified_phone_label_enabled: false,
                    creator_subscriptions_tweet_preview_api_enabled: true,
                    responsive_web_graphql_timeline_navigation_enabled: true,
                    responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
                    premium_content_api_read_enabled: false,
                    communities_web_enable_tweet_community_results_fetch: true,
                    c9s_tweet_anatomy_moderator_badge_enabled: true,
                    responsive_web_grok_analyze_button_fetch_trends_enabled: false,
                    responsive_web_grok_analyze_post_followups_enabled: true,
                    responsive_web_jetfuel_frame: false,
                    responsive_web_grok_share_attachment_enabled: true,
                    articles_preview_enabled: true,
                    responsive_web_edit_tweet_api_enabled: true,
                    graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
                    view_counts_everywhere_api_enabled: true,
                    longform_notetweets_consumption_enabled: true,
                    responsive_web_twitter_article_tweet_consumption_enabled: true,
                    tweet_awards_web_tipping_enabled: false,
                    responsive_web_grok_show_grok_translated_post: false,
                    responsive_web_grok_analysis_button_from_backend: true,
                    creator_subscriptions_quote_tweet_preview_enabled: false,
                    freedom_of_speech_not_reach_fetch_enabled: true,
                    standardized_nudges_misinfo: true,
                    tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
                    longform_notetweets_rich_text_read_enabled: true,
                    longform_notetweets_inline_media_enabled: true,
                    responsive_web_grok_image_annotation_enabled: true,
                    responsive_web_enhance_cards_enabled: false
                })
            }
        });
        const data = await response.json();
        if (data.hasOwnProperty('data')) {
            let requestResponse: IrequestRespones = {
                unixtime: response._headers._headersArray[16].value,
                lastFollowing: data.data.user.result.timeline.timeline.instructions[3].entries[0].content.itemContent.user_results.result.legacy.screen_name
            }
            return requestResponse
        }
        if (data.hasOwnProperty('errors')) {
            console.log(parametrs?.proxy.server);
            console.log(parametrs?.cookieHeader);
            console.log(data.errors[0].message, 'code', data.errors[0].code);
        }
        await this.context.dispose();
    }

    static async checkTwitterAccountFromDBandMakeTwitterRequest() {
        const request = new checkTwitterAccount();
        await request.makeConnect();
        await request.requestToDB();
        await request.closeConnect();
        await request.sendTestRequests();
    }
}