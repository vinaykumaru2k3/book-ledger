/**
 * Security rules for a reader's books, checked against the Firestore emulator.
 * Run with `npm run test:rules` (starts the emulator, runs this, stops it).
 */
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, setLogLevel } from "firebase/firestore";

setLogLevel("silent"); // every refused write would otherwise print a stack of PERMISSION_DENIED noise

let env;
// emulators:exec sets FIRESTORE_EMULATOR_HOST; 8080 is firebase.json's port.
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080").split(":");
const book = { title: "Dune", status: "want", rating: 0 };
const as = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "pustaka-rules-test",
    firestore: { rules: fs.readFileSync(path.resolve(__dirname, "../../firestore.rules"), "utf8"), host, port: Number(port) },
  });
});
afterAll(() => env?.cleanup());
beforeEach(() => env.clearFirestore());

describe("books", () => {
  it("owner can read and write their own book", async () => {
    const db = as("alice");
    await assertSucceeds(setDoc(doc(db, "users/alice/books/b1"), book));
    await assertSucceeds(getDoc(doc(db, "users/alice/books/b1")));
  });

  it("another user cannot read or write it", async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), "users/alice/books/b1"), book));
    const db = as("bob");
    await assertFails(getDoc(doc(db, "users/alice/books/b1")));
    await assertFails(setDoc(doc(db, "users/alice/books/b1"), book));
  });

  it("signed-out visitors cannot read", async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), "users/alice/books/b1"), book));
    await assertFails(getDoc(doc(as(null), "users/alice/books/b1")));
  });

  it("invalid status is rejected", async () => {
    await assertFails(setDoc(doc(as("alice"), "users/alice/books/b1"), { ...book, status: "lost" }));
  });

  it("the old maps collection is closed", async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), "maps/m1"), { ownerId: "alice", visibility: "public" }));
    await assertFails(getDoc(doc(as("alice"), "maps/m1")));
  });
});
