// Package users owns profile and preference data for a person.
//
// Authentication and sessions stay in package auth. This package does not
// expose HTTP routes in phase 00. GET /api/v1/auth/me belongs to auth until
// a profile representation is designed. No implementation is wired.
package users
