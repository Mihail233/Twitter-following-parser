import mysql = require("mysql2");
import { Iparametrs } from './readParametrsFromFile';

export interface Icookie {
    name: string,
    value: number | string
}

export default class connectionToDB {
    public connection: any;
    constructor() {
        this.connection = mysql.createConnection({
            host: "localhost",
            user: "root",
            database: "",
            password: "",
            multipleStatements: true 
        }).promise();
    }

    async makeConnect() {
        try {
            await this.connection.connect();
            console.log("Подключение к серверу MySQL успешно установлено");
        }
        catch(err: any) {
            console.error("Ошибка: " + err.message);
        }
    }

    async extractParametrs(twitterAccount: Iparametrs[], index: number) {
        let cookie: Icookie[] = [
            {
              name: 'auth_token',
              value: twitterAccount[index].token,
            },
            {
              name: 'ct0',
              value: twitterAccount[index].ct0,
            },
        ]
        const cookieHeader = cookie.map(c => `${c.name}=${c.value}`).join('; ');
        const csrfToken = cookie.find(c => c.name === 'ct0')?.value;
        if (!csrfToken) {
            console.error("CSRF токен не найден!");
            return;
        }
        let proxyPortUsernamePassword = twitterAccount[index].proxys.split(':');
        let proxy = {
            "server": 'http://' + proxyPortUsernamePassword[0] + ":" + proxyPortUsernamePassword[1],
            "username": proxyPortUsernamePassword[2] + '',
            "password": proxyPortUsernamePassword[3] + "",
        }
        return {proxy, csrfToken, cookieHeader};
    }

    async sleep(ms: number) {
        return new Promise((resolve) => setTimeout(resolve, ms * 1000));
    }
    
    async closeConnect() {
        try {
            await this.connection.end();
            console.log("Подключение закрыто");
        }
        catch(err: any) {
            console.error("Ошибка: " + err.message);
        }
    }
}