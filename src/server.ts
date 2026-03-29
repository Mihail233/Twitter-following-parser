import { Iparametrs } from './readParametrsFromFile';
import connectionToDB from './connection';

export default class InsertIntoDataBase extends connectionToDB {
    public connection: any;
    private parametrs: Iparametrs[];

    constructor(parametrs: Iparametrs[]) {
        super();
        this.parametrs = parametrs;
    }

    async sendQueryToDataBase() {
        for (let indexParametrs = 0; indexParametrs < this.parametrs.length; indexParametrs++) {
        let query = `
        USE twitterAccounts; 
        INSERT INTO parametrs (proxys, token, ct0) VALUES ('${this.parametrs[indexParametrs].proxys}', '${this.parametrs[indexParametrs].token}', '${this.parametrs[indexParametrs].ct0}')
        `
        console.log('Были добавлены: ',this.parametrs[indexParametrs].proxys, this.parametrs[indexParametrs].token)
            try {
                let result = await this.connection.query(query);
            }
            catch(err: any) {
                console.log(err)
                console.log('Повторный auth_token')
            }
        }
    }

    async requestToDB() {
        let query = `
        USE twitterAccounts;
        SELECT * FROM twitterAccounts.paramets;
        `
            try {
                let result = await this.connection.query(query);
                console.log(result);
            }
            catch(err: any) {
                console.log(err)
                console.log('Повторный auth_token')
            }
    }

    static async allParametrsToDataBase(parametrs: Iparametrs[]) {
        let connectWithDataBase = new InsertIntoDataBase(parametrs);
        await connectWithDataBase.makeConnect();
        await connectWithDataBase.sendQueryToDataBase();
        await connectWithDataBase.closeConnect();
    }
}