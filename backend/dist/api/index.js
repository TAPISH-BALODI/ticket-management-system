"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const platform_express_1 = require("@nestjs/platform-express");
const app_module_1 = require("../src/app.module");
const express = require("express");
async function bootstrap() {
    const server = express();
    const app = await core_1.NestFactory.create(app_module_1.AppModule, new platform_express_1.ExpressAdapter(server), { abortOnError: false });
    app.enableCors();
    await app.init();
    return server;
}
let ready;
exports.default = async (req, res) => {
    ready ??= bootstrap().catch(error => {
        ready = undefined;
        throw error;
    });
    const server = await ready;
    return server(req, res);
};
//# sourceMappingURL=index.js.map