#!/bin/bash

cd /home/ubuntu/projects/apt-global-fincon-backend

sudo docker-compose down

git pull origin develop

docker-compose up -d --build
