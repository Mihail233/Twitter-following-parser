import fs from 'fs';
import crypto from 'crypto';

export interface Iparametrs {
  proxys: string,
  token: string,
  ct0: string
}

export default class ReadProxyAndTokenFromFile {
  private proxyArr: string[];
  private authTokenArr: string[];
  private parametrs: Iparametrs[];

  constructor() {
    this.proxyArr = [];
    this.authTokenArr = [];
    this.parametrs = [];
  }

  fileEmpty(path: string) {
    if (fs.readFileSync(path, 'utf8').length == 0) {
        throw new Error(`Файл ${path} пуст`)
    }
  }

  readProxyFromFile(path: string) {
    if (path.includes('proxy')) {
      this.proxyArr = fs.readFileSync(path, 'utf8').split(/\r\n|\r|\n/g).filter(line => line.trim() !== '');
      for (let indexProxy = 0; indexProxy < this.proxyArr.length; indexProxy++) {
          let proxyPortUsernamePassword = this.proxyArr[indexProxy].split(':');
          if (proxyPortUsernamePassword.length != 4) {
              console.log('Проверьте прокси или пароль', this.proxyArr[indexProxy]);
              this.proxyArr.splice(indexProxy, 1);
              indexProxy--;
        }
      }
    }

    if (path.includes('auth_token')) {
      this.authTokenArr = fs.readFileSync(path, 'utf8').split(/\r\n|\r|\n/g).filter(line => line.trim() !== '');
      for (let indexToken = 0; indexToken < this.authTokenArr.length; indexToken++) {
        if (this.authTokenArr[indexToken].length != 40) {
          console.log('Неправильный auth_token', this.authTokenArr[indexToken]);
          this.authTokenArr.splice(indexToken, 1);
          indexToken--;
        }
      }
    }  
  }

  createArrayWithProxyTokenCT0 () {
    let longestArray: number = this.checkLongerArray();
    for (let index = 0; index < longestArray; index++) {
      if (typeof this.proxyArr[index] === 'string' && typeof this.authTokenArr[index] === 'string') {
        let threeParametrs: Iparametrs = this.createTriple(this.proxyArr[index], this.authTokenArr[index]);
        this.parametrs.push(threeParametrs);
      } else {
        this.throwErr(this.proxyArr[index], this.authTokenArr[index]);
      }
    }
    return this.parametrs;
  }
  
  checkLongerArray(): number {
    if (this.proxyArr.length > this.authTokenArr.length) {
      return this.proxyArr.length;
    } else {
      return this.authTokenArr.length;
    }
  }

  createTriple(firstElementProxy: string, secondElementToken: string): Iparametrs {
    let hash = this.generateCt0();
    let threeParametrs: Iparametrs = {
        proxys: firstElementProxy,
        token: secondElementToken,
        ct0: hash
    }
    return threeParametrs;
  }

  generateCt0() {
    const randomNum = Math.floor(Math.random() * 100000);
    const randomStr = randomNum.toString();
    const hash = crypto.createHash('md5').update(randomStr).digest('hex');
    return hash;
  }

  
  throwErr(proxy: string | undefined, token: string | undefined) {
    if (typeof proxy === 'undefined') {
      console.log('Не нашлось пары для', token, 'вы закинули больше auth_token, чем proxy');
    }
    if (typeof token === 'undefined') {
      console.log('Не нашлось пары для', proxy, 'вы закинули больше proxy, чем auth_token');
    }
  }

  truncateFail(path: string) {
    console.log(`Файл ${path} будет очищен`)
    fs.truncateSync(path);
  }

    static checkProxyAndTokenList() {
      let twitterData = new ReadProxyAndTokenFromFile();
      twitterData.fileEmpty('./resources/proxy.txt');
      twitterData.fileEmpty('./resources/auth_token.txt');
      twitterData.readProxyFromFile('./resources/proxy.txt');
      twitterData.readProxyFromFile('./resources/auth_token.txt');
      let parametrs: Iparametrs[] = twitterData.createArrayWithProxyTokenCT0();
      twitterData.truncateFail('./resources/proxy.txt');
      twitterData.truncateFail('./resources/auth_token.txt');
      return parametrs;
    }
}
