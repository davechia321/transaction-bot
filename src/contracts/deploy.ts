import { ContractFactory, Wallet } from "ethers";
import { parseUnits } from "ethers/lib/utils";
import ERC20 from "./abis/ERC20.json";
import WETH from "./abis/WETH.json";
import DEXFactory from "./abis/DEXFactory.json";
import DEXRouter from "./abis/DEXRouter.json";

type ERC20Metadata = {
    name: String;
    symbol: String;
    totalSupply: Number;
}

const ERC20Deploy = async (from: Wallet, metadata: ERC20Metadata) => {
    const ERC20Factory = new ContractFactory(ERC20.abi, ERC20.bytecode, from);
    const contract = await ERC20Factory.deploy(metadata.name, metadata.symbol, parseUnits(String(metadata.totalSupply)),{gasLimit:"1500000"});
    return contract.address
}

const dexDeploy = async (from: Wallet) => {
    const WETHFactory = new ContractFactory(WETH.abi, WETH.bytecode, from);
    const WETHContract = await WETHFactory.deploy({gasLimit:"600000"});
    const DEXFactoryFactory = new ContractFactory(DEXFactory.abi, DEXFactory.bytecode, from);
    const DEXFactorycontract = await DEXFactoryFactory.deploy(from.address,{gasLimit:"3000000"});
    const DEXRouterFactory = new ContractFactory(DEXRouter.abi, DEXRouter.bytecode, from);
    const DEXRoutercontract = await DEXRouterFactory.deploy(DEXFactorycontract.address, WETHContract.address,{gasLimit:"4000000"});
    return {
        router: DEXRoutercontract.address,
        WETH: WETHContract.address
    }

}

export const deployments = {
    ERC20Deploy,
    dexDeploy
}