import { config as dotenv } from 'dotenv';
dotenv()
import { startERC20bot } from "./activities/token";
import { startDexBot } from './activities/dex';

global.totalTxs = 0;
const start = async () => {
    try {
        await startERC20bot();
        await startDexBot();
    } catch (error) {
        console.log("bot error:", error.message);
    }
}

start();