import ReadProxyAndTokenFromFile from './readParametrsFromFile';
import InsertIntoDataBase from './server';
import checkTwitterAccount from './testTwitter';
import AddInfluencersToDB from './addInfluencersToDB';
import AddUserIdToInfl from './addUserIdToInfl';
import TwitterRequest from './twitterRequest';
import telegramBot from './telegramBot'; 

let tgBotik = new telegramBot();
tgBotik.initBot();
async function main() {
    let parametrs = await ReadProxyAndTokenFromFile.checkProxyAndTokenList();
    await InsertIntoDataBase.allParametrsToDataBase(parametrs);
    await AddInfluencersToDB.readAndAddToDBInfluencers();
    await checkTwitterAccount.checkTwitterAccountFromDBandMakeTwitterRequest();
    await AddUserIdToInfl.searchUserID();
    await TwitterRequest.checkTwitterAccountFromDBandMakeTwitterRequest(tgBotik);
}
main();
