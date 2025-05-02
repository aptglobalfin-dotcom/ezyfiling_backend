#!/bin/bash

cd /home/ubuntu/projects/apt-global-fincon-backend

git checkout develop

git pull origin develop

docker-compose down

docker-compose up -d --build
