const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "rajatsinghhhh503@gmail.com",
        pass: "npym qvjz qlug nmru",
    },
});

async function main() {
    try {
        await transporter.verify();
        console.log("Transporter verified successfully!");
    } catch (error) {
        console.error("Transporter verification failed:", error);
    }
}
main();
