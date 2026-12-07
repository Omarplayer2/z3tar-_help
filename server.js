require('dotenv').config();
const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits
} = require('discord.js');

const {
  DISCORD_TOKEN,
  CLIENT_ID,
  CLIENT_SECRET,
  GUILD_ID,
  VERIFIED_ROLE_ID,
  PUBLIC_URL = 'http://localhost:3000',
  DISCORD_INVITE_URL = 'https://discord.gg/9N4SshpFs',
  PORT = 3000
} = process.env;

const app = express();

// Serve the verification page with real OAuth enabled
app.get('/', (req, res) => {
  const htmlPath = path.join(__dirname, 'public', 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  html = html.replace(
    '</body>',
    `<script>window.__REAL_OAUTH__ = true;</script></body>`
  );
  res.send(html);
});

// Step 1: Redirect user to Discord OAuth2 when they click "فعل الان"
app.get('/auth/discord', (req, res) => {
  const redirectUri = encodeURIComponent(`${PUBLIC_URL}/auth/callback`);
  const url = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=identify`;
  res.redirect(url);
});

// Step 2: Discord redirects back with code -> verify user & grant Verified role
app.get('/auth/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.redirect('/?error=no_code');

  try {
    const tokenRes = await axios.post(
      'https://discord.com/api/oauth2/token',
      new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: `${PUBLIC_URL}/auth/callback`
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const userRes = await axios.get('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenRes.data.access_token}` }
    });

    const user = userRes.data;
    const guild = await client.guilds.fetch(GUILD_ID);
    const member = await guild.members.fetch(user.id);

    await member.roles.add(VERIFIED_ROLE_ID);

    return res.redirect(`/?verified=1&user=${encodeURIComponent(user.username)}`);
  } catch (err) {
    console.error('Verification error:', err.response?.data || err.message);
    return res.redirect('/?error=verify_failed');
  }
});

// Discord Bot Client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// Admin command: !setupverify (sends the Verification embed + "Open Now" button)
client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;
  if (message.content.trim().toLowerCase() !== '!setupverify') return;
  if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return;

  const embed = new EmbedBuilder()
    .setColor(0xdc2626)
    .setTitle('تفعيل الحساب | VERIFICATION')
    .setDescription(
      'أهلاً بك في السيرفر! عشان تفتح لك كل الرومات وتقدر تشارك معنا، اضغط على زر **Open Now** تحت وفعل حسابك خلال ثواني.'
    )
    .setFooter({ text: 'SkriptedSMP • by Z3TAR_De' });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel('Open Now')
      .setStyle(ButtonStyle.Link)
      .setURL(PUBLIC_URL)
  );

  await message.channel.send({ embeds: [embed], components: [row] });
  await message.delete().catch(() => {});
});

app.listen(PORT, () => {
  console.log(`Verification site running on ${PUBLIC_URL} (port ${PORT})`);
});

if (DISCORD_TOKEN) {
  client.login(DISCORD_TOKEN);
}
