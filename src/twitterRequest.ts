import checkTwitterAccount from './testTwitter';
import telegramBot from './telegramBot'; 
import { Iinfluencer } from './addInfluencersToDB';
import { Iobjectparametrs } from './testTwitter';
import moment from 'moment';

export interface IrequestRespones {
    unixtime: number,
    lastFollowing: string
}

export default class TwitterRequest extends checkTwitterAccount {
    public connection: any;
    private influencersId: Iinfluencer[];
    private unixTimers: {
        [key: string]: number,
    };

    constructor() {
        super();
        this.influencersId = [];
        this.unixTimers = {};
    }

    async requestToDBForInluencer() {
        let query = `
        USE twitterAccounts;
        SELECT * FROM influencers;
        `
            try {
                let result = await this.connection.query(query);
                this.influencersId = result[0][1];
            }
            catch(err: any) {
                console.log(err)
            }
    }

    createUnixObject() {
        for (let indexProxy = 0; indexProxy < this.allParametrs.length; indexProxy++) {
            this.unixTimers[this.allParametrs[indexProxy].proxys] = 0;
        }
    }

    async checkUnixTimer(profileName: string) {
        let unixNow = moment().unix()
        if (unixNow < this.unixTimers[profileName]) {
            let timeToWait = this.unixTimers[profileName] - unixNow + 60;
            console.log('подождать', timeToWait);
            await this.sleep(timeToWait);
        } else {
            console.log('No timeout');
        }
    }

    async sendRequestToLastFollowing(tgBotik: telegramBot) {
        for (let indexParametr = 0; indexParametr < this.allParametrs.length; indexParametr++) {
            await this.checkUnixTimer(this.allParametrs[indexParametr].proxys);
            let parametrsForAccount = await this.extractParametrs(this.allParametrs, indexParametr) as Iobjectparametrs;
            await this.makeContext(parametrsForAccount);
                for (let indexInfluencer = 0 ; indexInfluencer < this.influencersId.length; indexInfluencer++) {
                    try {
                        let requestResponse: IrequestRespones = await this.makeRequest(this.influencersId[indexInfluencer].user_id) as IrequestRespones;
                        //в случае получения ошибки на makeRequest, unixTimers берется из прошлого значения, но если будет случай когда при запросе с ошибкой обновится время, новый unixTimer не возратится
                        this.unixTimers[this.allParametrs[indexParametr].proxys] = requestResponse.unixtime;
                        await this.filterRepeatedLastFollowing(requestResponse.lastFollowing + ':' + this.influencersId[indexInfluencer].profile_name, tgBotik);
                    }
                    catch(err) {
                        console.log(err);
                    }
                }
        }
    }

    async filterRepeatedLastFollowing(lastFollowing_influencer: string, tgBotik: telegramBot) {
        let query = `
        USE twitterAccounts;
        SELECT lastFollowing_influencer FROM string_lastFollowing_influencer
        WHERE lastFollowing_influencer = '${lastFollowing_influencer}';
        `
            try {
                let result = await this.connection.query(query);
                if (result[0][1].length == 0) {
                    await tgBotik.giveFollower(lastFollowing_influencer);
                    await this.sendLastFollowingToDB(lastFollowing_influencer);
                }
            }
            catch(err: any) {
                console.log(err)
            }
    }

    async sendLastFollowingToDB(lastFollowing_influencer: string) {
        let query = `
        USE twitterAccounts; 
        INSERT INTO string_lastFollowing_influencer (lastFollowing_influencer) VALUES ('${lastFollowing_influencer}')
        `
        try {
            await this.connection.query(query);
        }
        catch(err: any) {
            console.log(err)
        }
    }

    static async checkTwitterAccountFromDBandMakeTwitterRequest(tgBotik?: telegramBot) {
        const lastFollowing = new TwitterRequest();
        await lastFollowing.makeConnect();
        await lastFollowing.requestToDB();
        await lastFollowing.requestToDBForInluencer();
        await lastFollowing.createUnixObject();
        while (true) {
            await lastFollowing.sendRequestToLastFollowing(tgBotik as telegramBot);
        }
        await lastFollowing.closeConnect();
    }
}
