import fs from 'fs';
import connectionToDB from './connection';

export interface Iinfluencer {
    profile_name: string,
    user_id: number | string
}

export default class AddInfluencersToDB extends connectionToDB {
    private influencers: string[];
    constructor() {
        super();
        this.influencers = [];
    }

    readAllInfluncersFromFile(path: string) {
        this.influencers = fs.readFileSync(path, 'utf8').split('\n').filter(name => name !== '');
        fs.truncateSync(path);
    }

    saveOnlyUserName() {
        for (let i = 0; i < this.influencers.length; i++) {
            if (this.influencers[i] == '') {
                this.influencers.splice(i, 1);
                i--;
                continue;
            }
            this.influencers[i].trim();
            if (this.influencers[i].startsWith('@')) {
                this.influencers[i] = this.influencers[i].slice(1);
            } else if (this.influencers[i].startsWith('https://x.com/')) {
                this.influencers[i] = this.influencers[i].replace('https://x.com/', '');
            } else {
                console.log('Неправильный формат', this.influencers[i],);
                this.influencers.splice(i, 1);
                i--;
                continue;
            }
        }
    }

    async sendQueryToDataBase() {
        for (let indexInfluencer = 0; indexInfluencer < this.influencers.length; indexInfluencer++) {
            let query = `
            USE twitterAccounts; 
            INSERT INTO influencers (profile_name) VALUES ('${this.influencers[indexInfluencer]}')
            `
            try {
                let result = await this.connection.query(query);
            }
            catch(err: any) {
                console.log('Повторный influencer', this.influencers[indexInfluencer])
            }
        }
    }

    static async readAndAddToDBInfluencers() {
        const profileName = new AddInfluencersToDB();
        profileName.readAllInfluncersFromFile('./influencers.txt');
        profileName.saveOnlyUserName();
        await profileName.makeConnect();
        await profileName.sendQueryToDataBase();
        await profileName.closeConnect();
    }
}
