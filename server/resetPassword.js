
const readline = require("readline");
const bcrypt = require("bcryptjs");
const prisma = require("./database");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function resetPassword() {
  rl.question("Enter registered email: ", async (email) => {
    rl.question("Enter your new password: ", async (password) => {
      try {
        if (password.length < 8 || password.length > 72) {
          console.log("Password must be 8 to 72 characters.");
          return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.update({
          where: { email: email.trim().toLowerCase() },
          data: { password: hashedPassword }
        });

        console.log("Password reset successfully for:", user.email);
      } catch (error) {
        console.log("Password reset failed:", error.message);
      } finally {
        rl.close();
        await prisma.$disconnect();
      }
    });
  });
}

resetPassword();