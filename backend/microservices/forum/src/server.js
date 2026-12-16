const app = require('./app');
const { sequelize } = require('./models');
const eurekaClient = require('./config/eureka');

const PORT = process.env.PORT || 8083;

sequelize.sync({ alter: true }).then(() => {
  app.listen(PORT, () => {
    console.log(`Forum service running on port ${PORT}`);
    eurekaClient.start();
  });
});