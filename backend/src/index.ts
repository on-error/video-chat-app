import http from 'http';
import { Server, Socket } from 'socket.io';
import { UserManager } from './manager/UserManager';
import express from 'express';
// const express = require('express');
// const { Server, Socket } = require('socket.io');
// const { UserManager } = require('./manager/UserManager');
// const http = require('http');

const app = express();
const server = http.createServer(http);

const io = new Server(server, {
  cors: { origin: '*' },
});
//
const userManager = new UserManager();

io.on('connection', (socket: Socket) => {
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
