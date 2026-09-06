# Finance Manager

A React Native app that automatically tracks personal expenses by reading incoming SMS messages and extracting transaction data, no manual entry required.

## What it does

Most budgeting apps require manually logging every expense. This app instead parses transaction SMS alerts from banks/accounts using a configurable regex rule engine, then lets the user review and approve each detected transaction before it is added to their ledger.

## Features
- SMS parsing via a regex rule engine to detect transaction alerts
- Manual approval flow: parsed transactions are reviewed before being saved, avoiding false positives
- Transaction categorization
- Multi-account balance tracking
- Spending charts and summaries

## Tech stack

React Native, TypeScript, SQLite (on-device storage), a custom regex rule engine for SMS parsing.

## Status

Personal project, built Jun to Jul 2025. Actively maintained.
