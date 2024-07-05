import { Wallet, ethers } from "ethers"
import { parseUnits } from "ethers/lib/utils";

const privateKeys = [process.env.PRIVATEKEY1];

const getProvider = () => {
    return new ethers.providers.JsonRpcProvider(process.env.RPC || "")
}

export const getMainWallet = () => {
    return new ethers.Wallet(privateKeys[0], getProvider());
}

export const createNewWallet = (count: number) => {
    const wallets = [];
    for (let i = 0; i < count; i++) {
        let newWallet = ethers.Wallet.createRandom();
        newWallet = newWallet.connect(getProvider());
        wallets.push(newWallet)
    }
    return wallets
}

export const faucet = async (wallets: Wallet[], amount: string = "1") => {
    const mainWallet = getMainWallet();
    for (let i = 0; i < wallets.length; i++) {
        let tx = await mainWallet.sendTransaction({ to: wallets[i].address, value: parseUnits(amount) });
        await tx.wait();
        console.log(`faucet to ${wallets[i].address} from ${mainWallet.address}`)
    }
}