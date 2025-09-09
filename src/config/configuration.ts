import 'dotenv/config';
export default () => ({
  port: process.env.PORT || 3000,
  env: process.env.NODE_ENV,
  swagger: {
    user: process.env.SWAGGER_USER,
    password: process.env.SWAGGER_PASSWORD,
    pathPublic: process.env.SWAGGER_PATH_PUBLIC,
  },
});
