import colors from 'colors';
import { deployments, transactions } from "../contracts"
import { createNewWallet, faucet } from "../wallets"

const randomNumber = (max: number) => {
    return Math.floor(Math.random() * max);
}

const delay = (delayInms) => {
    return new Promise(resolve => setTimeout(resolve, delayInms));
};

const tokenMetadatas = [
    // {
    //     name: "TechCoin",
    //     symbol: "TCH",
    //     totalSupply: 1000000000
    // },
    // {
    //     name: "GreenLeaf",
    //     symbol: "GLF",
    //     totalSupply: 500000000
    // },
    // {
    //     name: "QuantumBit",
    //     symbol: "QBT",
    //     totalSupply: 2000000000
    // },
    // {
    //     name: "BlockChainX",
    //     symbol: "BCX",
    //     totalSupply: 750000000
    // },
    {
        name: "NixieToken",
        symbol: "NT",
        totalSupply: 1500000000
    },
    {
        name: "Hypnos",
        symbol: "HT",
        totalSupply: 1000000000
    },
    {
        name: "Morpheus",
        symbol: "QST",
        totalSupply: 600000000
    },
    {
        name: "Zephyr",
        symbol: "ZP",
        totalSupply: 800000000
    },
    {
        name: "Aetherium",
        symbol: "ATT",
        totalSupply: 1200000000
    },
    {
        name: "DigiByte",
        symbol: "DBT",
        totalSupply: 900000000
    },
]

export const makeTokenTransactions = async (id: number = 0) => {
    console.log(colors.red(`${tokenMetadatas[id].name} transfer bot started...`));
    const adminWallet = createNewWallet(1)[0];
    await faucet([adminWallet],"50");

    const tokenContractAddress = await deployments.ERC20Deploy(adminWallet, {
        name: tokenMetadatas[id].name,
        symbol: tokenMetadatas[id].symbol,
        totalSupply: tokenMetadatas[id].totalSupply
    });
    console.log(`${tokenMetadatas[id].name} address is`, tokenContractAddress);

    const sendTokens = async () => {
        const walletCount = randomNumber(4);
        const wallets = createNewWallet(walletCount);
        try {
            for (let i = 0; i < walletCount; i++) {
                const sendAmount = randomNumber(10000);
                await transactions.sendToken(tokenContractAddress, adminWallet, wallets[i], sendAmount)
                console.log(colors.yellow(`${tokenMetadatas[id].name} ${sendAmount} sent to ${wallets[i].address}`));
            }
        } catch (error) {
            console.error("sendTokens error", error.message);
        }
        const nextTime = randomNumber(60000);
        console.log(colors.yellow(`${tokenMetadatas[id].name} transfer after ${nextTime / 1000}s`));
        setTimeout(sendTokens, nextTime);
    }
    sendTokens();
}

export const startERC20bot = async () => {
    for (let i = 0; i < tokenMetadatas.length; i++) {
        await makeTokenTransactions(i)
        await delay(3000);
    }
}