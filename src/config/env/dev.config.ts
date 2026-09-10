export default () => ({
  port: process.env.PORT,
  db: {
    url: process.env.DB_URL,
  },
  Email :{
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  access: {
    jwt_secret: process.env.JWT_SECRET,
  },
  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
  },
  cloud: {},
});