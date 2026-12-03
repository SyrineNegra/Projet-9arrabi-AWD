const { Eureka } = require('eureka-js-client');

const PORT = Number(process.env.PORT || 8099);

const client = new Eureka({
    instance: {
        app: 'FORUM-SERVICE',
        hostName: 'localhost',
        ipAddr: '127.0.0.1',
        port: { $: PORT, '@enabled': 'true' },
        vipAddress: 'forum-service',
        statusPageUrl: `http://localhost:${PORT}/api-docs`,
        dataCenterInfo: {
            '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
            name: 'MyOwn'
        }
    },
    eureka: {
        host: process.env.EUREKA_HOST || 'localhost',
        port: Number(process.env.EUREKA_PORT || 8761),
        servicePath: '/eureka/apps/'
    }
});

module.exports = client;