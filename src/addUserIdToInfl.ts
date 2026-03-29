import { request } from 'playwright';
import connectionToDB from './connection';
import { Iparametrs } from './readParametrsFromFile';
import { Iinfluencer } from './addInfluencersToDB';
import { Icookie } from './connection';

export default class AddUserIdToInfl extends connectionToDB {
    private influencers: Iinfluencer[];
    private twitterAccount: Iparametrs[];
    private cookie: Icookie[];

    constructor() {
        super();
        this.influencers = [];
        this.twitterAccount = [];
        this.cookie = [];
    }

    async sendQueryToDataBaseToInfluencers() {
        let query = `
        USE twitterAccounts; 
        SELECT * FROM influencers 
        WHERE user_id = 0;
        `
        try {
            let result = await this.connection.query(query);
            this.influencers = result[0][1];
        }
        catch(err: any) {
            console.log(err)
        }
    }

    async sendQueryToDataBaseToTwitterAccount() {
        let query = `
        USE twitterAccounts; 
        SELECT * FROM parametrs 
        `
        try {
            let result = await this.connection.query(query);
            this.twitterAccount = result[0][1];
        }
        catch(err: any) {
            console.log(err)
        }
    }

    async getUsersIds() {
        for (let indexInfluencer = 0; indexInfluencer < this.influencers.length; indexInfluencer++) {
            try {
                this.influencers[indexInfluencer].user_id = await this.requestToUserId(this.influencers[indexInfluencer].profile_name);
                await this.enterUser_idInDB(this.influencers[indexInfluencer].profile_name, this.influencers[indexInfluencer].user_id);
            }
            catch(err) {
                console.log(err);
            }
        }
    }    

    async requestToUserId(profileName: string) {
        let objectWithParametrs = await this.extractParametrs(this.twitterAccount, 0);
        const context = await request.newContext({
            proxy : objectWithParametrs?.proxy,
            extraHTTPHeaders: {
              'accept': '*/*',
              'accept-language': 'ru-RU,ru;q=0.6',
              'content-type': 'application/json',
              'priority': 'u=1, i',
              'referer': `https://x.com/${profileName}`,
              'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Brave";v="134"',
              'sec-ch-ua-mobile': '?0',
              'sec-fetch-dest': 'empty',
              'sec-fetch-mode': 'cors',
              'sec-fetch-site': 'same-origin',
              'sec-gpc': '1',
              'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
              'x-csrf-token': objectWithParametrs?.csrfToken as string,
              'x-twitter-active-user': 'yes',
              'x-twitter-auth-type': 'OAuth2Session',
              'x-twitter-client-language': 'en',
              'cookie': objectWithParametrs?.cookieHeader as string
            },
          });
          const response = await context.get('https://x.com/i/api/graphql/-0XdHI-mrHWBQd8-oLo1aA/ProfileSpotlightsQuery', {
            params: {
                variables: JSON.stringify({
                    screen_name: `${profileName}`,
                })
            }
          });
          const data = await response.json();  
          await context.dispose();
          return data.data.user_result_by_screen_name.result.rest_id;
    }

    async enterUser_idInDB(profileName: string, userId: number | string) {
        let query = `
        USE twitterAccounts;
        UPDATE influencers SET user_id = '${userId}' WHERE profile_name = '${profileName}';
        `
        try {
            await this.connection.query(query);
        }
        catch(err: any) {
            console.log(err)
        }
    }

    static async searchUserID() {
        const userId = new AddUserIdToInfl();
        await userId.makeConnect();
        await userId.sendQueryToDataBaseToInfluencers();
        await userId.sendQueryToDataBaseToTwitterAccount();
        await userId.getUsersIds();
        await userId.closeConnect();
    }
}
