import colors from 'colors';
import { deployments, transactions } from "../contracts"
import { createNewWallet, faucet } from "../wallets";

const randomNumber = (max: number) => {
    return Math.floor(Math.random() * max);
}
const delay = (delayInms) => {
    return new Promise(resolve => setTimeout(resolve, delayInms));
};

const tokenMetadatas = [
    {
        name: "SmartPay",
        symbol: "CB",
        totalSupply: 1000000000
    },
    {
        name: "Spectra",
        symbol: "NNT",
        totalSupply: 500000000
    },
    {
        name: "Nexus",
        symbol: "DCT",
        totalSupply: 2000000000
    },
    {
        name: "EcoToken",
        symbol: "ETT",
        totalSupply: 750000000
    },
    {
        name: "OceanWave",
        symbol: "OW",
        totalSupply: 1500000000
    },
    {
        name: "EarthCoin",
        symbol: "EC",
        totalSupply: 1000000000
    },
    {
        name: "StarLink",
        symbol: "SL",
        totalSupply: 600000000
    },
    {
        name: "FutureTech",
        symbol: "FT",
        totalSupply: 800000000
    },
    {
        name: "NeoCoin",
        symbol: "NC",
        totalSupply: 1200000000
    },
    {
        name: "WealthToken",
        symbol: "WLT",
        totalSupply: 900000000
    },
]

export const startDexBot = async () => {
    console.log(colors.red(`dex bot started...`));
    const adminWallet = createNewWallet(1)[0];
    await faucet([adminWallet], "2");
    const { router, WETH } = await deployments.dexDeploy(adminWallet);
    console.log(`dex router is ${router} and WETH is ${WETH}`);

    for (let i = 1; i < tokenMetadatas.length; i += 2) {
        await startSwapBot(router, [i - 1, i])
        await delay(3000);
    }
}

const startSwapBot = async (dexRouter: string, tokenIds: number[]) => {
    console.log(colors.green(`swap bot started for ${tokenMetadatas[tokenIds[0]].name} and ${tokenMetadatas[tokenIds[1]].name}`));
    const adminWallet = createNewWallet(1)[0];
    await faucet([adminWallet],"100");
    const token1 = await deployments.ERC20Deploy(adminWallet, {
        name: tokenMetadatas[tokenIds[0]].name,
        symbol: tokenMetadatas[tokenIds[0]].symbol,
        totalSupply: tokenMetadatas[tokenIds[0]].totalSupply
    });
    const token2 = await deployments.ERC20Deploy(adminWallet, {
        name: tokenMetadatas[tokenIds[1]].name,
        symbol: tokenMetadatas[tokenIds[1]].symbol,
        totalSupply: tokenMetadatas[tokenIds[1]].totalSupply
    });

    await transactions.addLiquidity(dexRouter, adminWallet, token1, token2, 1000000, 3000000);

    const swapTokens = async () => {
        const swapId = randomNumber(2);
        let swapAmount = randomNumber(10000);
        try {
            if (swapId == 0) await transactions.swapToken(dexRouter, adminWallet, token1, token2, swapAmount);
            else await transactions.swapToken(dexRouter, adminWallet, token2, token1, swapAmount);
        } catch (error) {
            console.log("swapTokens error", error.message);
        }
        const nextTime = randomNumber(20000);
        console.log(colors.cyan(`swap ${swapAmount} ${tokenMetadatas[tokenIds[0]].name} and ${tokenMetadatas[tokenIds[1]].name}, next after ${nextTime / 1000}s`));
        setTimeout(swapTokens, nextTime);
    }
    swapTokens();
}
