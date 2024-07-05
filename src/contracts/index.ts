import { Wallet, ethers } from "ethers";
import { parseUnits } from "ethers/lib/utils";
import ERC20 from "./abis/ERC20.json";
import DEXRouter from "./abis/DEXRouter.json";
import { deployments } from "./deploy";

const monitorTotalTxs = ()=>{
    global.totalTxs++
    if(global.totalTxs%10==0)console.log(`total txs ${global.totalTxs}`);
}

const getERC20 = (tokenAddress: string, provider: any) => {
    return new ethers.Contract(tokenAddress, ERC20.abi, provider);
}
const getRouter = (routerAddress: string, provider: any) => {
    return new ethers.Contract(routerAddress, DEXRouter.abi, provider);
}

const sendETH = async (from: Wallet, to: Wallet, amount: string | number) => {
    const tx = await from.sendTransaction({ to: to.address, value: parseUnits(String(amount)) });
    await tx.wait();
    monitorTotalTxs()
}

const sendToken = async (tokenAddress: string, from: Wallet, to: Wallet, amount: string | number) => {
    const token = getERC20(tokenAddress, from);
    const tx = await token.transfer(to.address, parseUnits(String(amount)));
    monitorTotalTxs()
}

// dex transactions
const addLiquidity = async (routerAddress: string, from: Wallet, token1Address: string, token2Address: string, amount1: number, amount2: number) => {
    const token1 = getERC20(token1Address, from);
    const token2 = getERC20(token2Address, from);
    const router = getRouter(routerAddress, from);
    let tx = await token1.approve(routerAddress, parseUnits(String(amount1)));
    await tx.wait();
    tx = await token2.approve(routerAddress, parseUnits(String(amount2)));
    await tx.wait();

    tx = await router.addLiquidity(
        token1Address,
        token2Address,
        parseUnits(String(amount1)),
        parseUnits(String(amount2)),
        0,
        0,
        from.address,
        "111111111111111111111"
    );
    await tx.wait();
    monitorTotalTxs()
}

const swapToken = async (routerAddress: string, from: Wallet, token1Address: string, token2Address: string, amount1: number) => {
    const token1 = getERC20(token1Address, from);
    const router = getRouter(routerAddress, from);
    let tx = await token1.approve(routerAddress, parseUnits(String(amount1)));
    await tx.wait();
    tx = await router.swapExactTokensForTokens(
        parseUnits(String(amount1)),
        0,
        [token1Address,token2Address],
        from.address,
        "111111111111111111111"
    );
    await tx.wait();
    monitorTotalTxs()
}

const transactions = {
    sendETH,
    sendToken,
    addLiquidity,
    swapToken
}

export {
    deployments,
    transactions
}