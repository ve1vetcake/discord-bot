const { Client, GatewayIntentBits } = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

// AFK STORAGE
const afkUsers = new Map();

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  // ---------------- PING ----------------
  if (message.content === ".ping") {
    message.reply("pong 🏓 (bot is alive)");
  }

  // ---------------- KICK ----------------
  if (message.content.startsWith(".kick")) {
    if (!message.member.permissions.has("KickMembers")) {
      return message.reply("you don’t have permission to kick.");
    }

    const user = message.mentions.members.first();
    if (!user) return message.reply("mention someone to kick.");

    await user.kick();

    message.channel.send(
      `👢 ${user.user.tag} was kicked by ${message.author.tag}`
    );
  }

  // ---------------- BAN ----------------
  if (message.content.startsWith(".ban")) {
    if (!message.member.permissions.has("BanMembers")) {
      return message.reply("you don’t have permission to ban.");
    }

    const user = message.mentions.members.first();
    if (!user) return message.reply("mention someone to ban.");

    await user.ban();

    message.channel.send(
      `🚫 ${user.user.tag} was banned by ${message.author.tag}`
    );
  }

  // ---------------- TIMEOUT ----------------
  if (message.content.startsWith(".timeout")) {
    if (!message.member.permissions.has("ModerateMembers")) {
      return message.reply("you don’t have permission to timeout.");
    }

    const args = message.content.split(" ");
    const user = message.mentions.members.first();
    const minutes = args[2];

    if (!user || !minutes) {
      return message.reply("use .timeout @user 10");
    }

    await user.timeout(minutes * 60 * 1000);

    message.channel.send(
      `⏱️ ${user.user.tag} was timed out for ${minutes}m by ${message.author.tag}`
    );
  }

  // ---------------- UNTIMEOUT ----------------
  if (message.content.startsWith(".untimeout")) {
    if (!message.member.permissions.has("ModerateMembers")) {
      return message.reply("you don’t have permission.");
    }

    const user = message.mentions.members.first();
    if (!user) return message.reply("mention someone.");

    await user.timeout(null);

    message.channel.send(
      `✅ Timeout removed from ${user.user.tag} by ${message.author.tag}`
    );
  }

  // ---------------- AFK SET ----------------
  if (message.content.startsWith(".afk")) {
    const reason = message.content.split(" ").slice(1).join(" ") || "AFK";

    afkUsers.set(message.author.id, reason);

    message.channel.send(
      `💤 ${message.author.tag} is now AFK: ${reason}`
    );
  }

  // ---------------- AFK CHECK ----------------
  if (afkUsers.has(message.author.id)) {
    afkUsers.delete(message.author.id);

    message.channel.send(
      `👋 welcome back ${message.author.tag}, AFK removed.`
    );
  }

  // ---------------- CHECK IF TAGGED AFK USER ----------------
  const mentioned = message.mentions.users.first();
  if (mentioned && afkUsers.has(mentioned.id)) {
    const reason = afkUsers.get(mentioned.id);

    message.reply(
      `💤 that user is AFK: ${reason}`
    );
  }
});

client.login(process.env.DISCORD_TOKEN);