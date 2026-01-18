import 'dotenv/config';
import express from 'express';
import jwt from 'jsonwebtoken';

const app = express();
app.use(express.json());

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.sendStatus(401);

  const token = header.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    res.sendStatus(401);
  }
}

app.get('/me', auth, (req, res) => {
  res.json({
    userId: req.userId,
    data: `This data belongs to user ${req.userId}`,
  });
});


app.get('/auth/google', (req, res) => {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
  });

  res.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params}`
  );
});


app.get('/auth/google/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.sendStatus(400);

  // 1. Exchange code → token
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: 'authorization_code',
    }),
  });

  const tokenData = await tokenRes.json();

  // 2. Fetch Google user
  const userRes = await fetch(
    'https://www.googleapis.com/oauth2/v3/userinfo',
    {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    }
  );

  const googleUser = await userRes.json();

  // 3. Create or find user (mock DB)
  const user = {
    id: googleUser.sub,
    email: googleUser.email,
    name: googleUser.name,
  };

  // 4. Issue YOUR JWT
  const appToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({
    message: 'Login successful',
    token: appToken,
    user,
  });
});



app.listen(process.env.PORT, () => {
  console.log(`Server running on ${process.env.PORT}`);
});
