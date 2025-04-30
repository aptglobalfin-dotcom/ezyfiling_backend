#!/bin/bash

cd /home/ubuntu/projects/apt-global-fincon-backend

git pull origin develop

docker-compose up -d --build
