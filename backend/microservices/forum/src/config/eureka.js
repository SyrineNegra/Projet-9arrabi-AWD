const { Eureka } = require('eureka-js-client');

const PORT = Number(process.env.PORT || 8199);
const HOST = process.env.EUREKA_INSTANCE_HOST || process.env.HOSTNAME || 'localhost';

const client = new Eureka({
    instance: {
        app: 'forum',
        hostName: HOST,
        ipAddr: HOST,
        port: {
            $: PORT,
            '@enabled': 'true'
        },
        vipAddress: 'forum',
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