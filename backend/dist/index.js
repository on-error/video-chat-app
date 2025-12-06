"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const UserManager_1 = require("./manager/UserManager");
const express_1 = __importDefault(require("express"));
// const express = require('express');
// const { Server, Socket } = require('socket.io');
// const { UserManager } = require('./manager/UserManager');
// const http = require('http');
const app = (0, express_1.default)();
const server = http_1.default.createServer(http_1.default);
const io = new socket_io_1.Server(server, {
    cors: { origin: '*' },
});
//
const userManager = new UserManager_1.UserManager();
io.on('connection', (socket) => {
    console.log('user connected and trying to add');
    userManager.addUser('random', socket);
    socket.on('disconnect', () => {
        console.log('disconnected');
        userManager.removeUser(socket.id);
    });
});
server.listen(3002, () => {
    console.log('server started ------ listening on 3000');
});
