//@ts-ignore
import TelegramApi from 'node-telegram-bot-api';
import fs from 'fs';

export default class telegramBot {
    public token: string;
    public chatId: string;
    public bot: any;

    constructor () {
        this.token = '';
        this.chatId = '';
        this.bot = {}
    }

    initBot() {
        const bot = new TelegramApi(this.token, {polling: true});
        this.bot = bot;
    }

    async giveFollower(lastFollowing_influencer: string) {{
                let  following = lastFollowing_influencer.split(':');
                try {
                    await this.bot.sendMessage(
                        this.chatId, 
                        `🔹 На [${following[0]}](https://x.com/${following[0]}) подписался [${following[1]}](https://x.com/${following[1]})`, 
                        { parse_mode: "Markdown", disable_web_page_preview: false }
                    );
                }
                catch(err) {
                    console.log(err);
                }
            }
    }
}