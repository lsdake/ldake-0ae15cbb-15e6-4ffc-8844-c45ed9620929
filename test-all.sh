#!/bin/bash

echo "Running all tests..."

# Run backend tests
echo "Running API tests..."
npx jest --config=apps/api/jest.config.js --verbose

# Run auth library tests
echo "Running Auth library tests..."
npx jest --config=libs/auth/jest.config.js --verbose

echo "All tests completed!"
