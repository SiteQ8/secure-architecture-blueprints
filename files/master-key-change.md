# Changing the master key of a payment HSM

A starting point. The manual of your HSM decides the exact commands and their order.

## Before you start

- The change is approved, with the date, the room and the people named in it.
- Three key custodians are present, each with their own smart card and PIN.
- The secondary HSM is reachable and in step with the primary.

## Steps

1. Switch off automatic failover, so the two HSMs never run under different keys.
2. Each custodian signs in to the primary HSM with their own card and PIN.
3. Generate the new master key inside the HSM and write down its check value.
4. Write one component of the key to each custodian's card. Nobody holds two.
5. Load the components into the secondary HSM and compare the check value.
6. Encrypt the working keys again under the new master key.
7. Switch failover on again.
8. Process a test payment on each HSM and read the logs.
9. Seal the cards, sign the record, and destroy the old components when their time is over.

## If it goes wrong

Until step 6 the old master key still works. Stop, go back to it, and leave failover off until both HSMs show the same check value.
