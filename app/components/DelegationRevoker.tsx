'use client';

import { usePrivy, useSessionSigners } from "@privy-io/react-auth";
import { useEffect, useRef } from "react";

/**
 * Revokes the server side signing access to embedded wallets which
 * earlier versions granted at login. Failures are retried the next time
 * the app is loaded.
 */
export function DelegationRevoker() {
  const { ready, authenticated, user } = usePrivy();
  const { removeSessionSigners } = useSessionSigners();
  const attemptedAddresses = useRef(new Set<string>());

  useEffect(() => {
    if (!ready || !authenticated || !user) return;

    const revoke = async () => {
      for (const account of user.linkedAccounts) {
        if (
          account.type !== "wallet" ||
          account.walletClientType !== "privy" ||
          !account.delegated ||
          attemptedAddresses.current.has(account.address)
        ) {
          continue;
        }
        attemptedAddresses.current.add(account.address);
        try {
          await removeSessionSigners({ address: account.address });
        } catch (error) {
          console.error("Failed to revoke wallet delegation:", error);
        }
      }
    };

    revoke();
  }, [ready, authenticated, user, removeSessionSigners]);

  return null;
}
