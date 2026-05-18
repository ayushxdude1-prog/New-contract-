const { ethers } = require("ethers");

const provider = new ethers.providers.JsonRpcProvider("https://bsc-dataseed.binance.org/");

// Private key ko code mein nahi, Render ke Environment mein save karein
const PRIVATE_KEY = process.env.PRIVATE_KEY; 

if (!PRIVATE_KEY) {
    console.error("ERROR: PRIVATE_KEY nahi mili! Render ke Environment variables mein add karein.");
    process.exit(1);
}

const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
console.log("Bot Wallet Address: " + wallet.address);

const contractAddress = "0x725a93aF9273522430C210debF24F92e79C7E38D";

const abi = [
    "function sweepAll() external",
    "function getTotalUsers() view returns (uint256)"
];

const contract = new ethers.Contract(contractAddress, abi, wallet);

async function autoSweep() {
    try {
        const totalUsers = await contract.getTotalUsers();
        console.log("Total Registered Users: " + totalUsers);
        
        if (totalUsers > 0) {
            console.log("Checking users for USDT...");
            const tx = await contract.sweepAll();
            console.log("Transaction bheji gayi... Hash: " + tx.hash);
            await tx.wait();
            console.log("Sweep successful! USDT pull ho gaya.");
        } else {
            console.log("Koi user register nahi hua hai abhi.");
        }
    } catch (err) {
        console.error("---- SWEEP ERROR ----");
        console.error(err.message);
    }
}

console.log("Auto-Sweep Bot Shuru ho gaya...");
autoSweep(); 
setInterval(autoSweep, 15000);