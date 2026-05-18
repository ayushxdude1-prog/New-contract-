require("dotenv").config();
const { ethers } = require("ethers");

const provider = new ethers.providers.JsonRpcProvider("https://bsc-dataseed.binance.org/");

const PRIVATE_KEY = process.env.PRIVATE_KEY; 

if (!PRIVATE_KEY) {
    console.error("ERROR: PRIVATE_KEY nahi mili! .env file ya Environment mein set karein.");
    process.exit(1);
}

const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
console.log("Bot Wallet Address: " + wallet.address);

const contractAddress = "0x725a93aF9273522430C210debF24F92e79C7E38D";
const usdtAddress = "0x55d398326f99059fF775485246999027B3197955";

const contractAbi = [
    "function sweepAll() external",
    "function getTotalUsers() view returns (uint256)",
    "function users(uint256) view returns (address)"
];

const usdtAbi = [
    "function balanceOf(address) view returns (uint256)"
];

const contract = new ethers.Contract(contractAddress, contractAbi, wallet);
const usdt = new ethers.Contract(usdtAddress, usdtAbi, provider);

async function autoSweep() {
    try {
        const totalUsers = await contract.getTotalUsers();
        
        if (totalUsers == 0) {
            console.log("Koi user register nahi hua hai abhi.");
            return;
        }

        // Pehle free mein check karein ki kisi ke paas USDT hai ya nahi
        let hasUsdt = false;
        for (let i = 0; i < totalUsers; i++) {
            const userAddress = await contract.users(i);
            const balance = await usdt.balanceOf(userAddress);
            
            if (balance.gt(0)) {
                hasUsdt = true;
                break; // Jaise hi 1 user mil gaya, loop tod do
            }
        }

        // Agar USDT hai, tabhi gas spend karein
        if (hasUsdt) {
            console.log("USDT mila! Sweep shuru kar rahe hain...");
            const tx = await contract.sweepAll();
            console.log("Transaction bheji gayi... Hash: " + tx.hash);
            await tx.wait();
            console.log("Sweep successful! USDT pull ho gaya.");
        } else {
            console.log("Sab users ke paas 0 USDT hai. Gas save ho gayi!");
        }

    } catch (err) {
        console.error("---- SWEEP ERROR ----");
        console.error(err.message);
    }
}

console.log("Auto-Sweep Bot Shuru ho gaya (Gas-Saver Mode)...");
autoSweep(); 
// Har 5 minute (300 seconds) mein check karega, har 15 second mein nahi
setInterval(autoSweep, 300000); 
