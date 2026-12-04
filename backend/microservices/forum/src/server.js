require('dotenv').config();

const app = require('./app');
const { sequelize } = require('./models');
const eurekaClient = require('./config/eureka');

const PORT = Number(process.env.PORT || 8099);

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    app.listen(PORT, () => {
      console.log(`Forum service running on port ${PORT}`);
      eurekaClient.start();
    });
  } catch (err) {
    console.error('Failed to start forum service:', err);
    process.exit(1);
  }
}

startServer();