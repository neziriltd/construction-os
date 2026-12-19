#!/bin/bash
# Builds the sample packs and files the feature tests use.
cd "$(dirname "$0")"; mkdir -p /tmp/cos-shots
rm -rf /tmp/drfx /tmp/upfx; mkdir -p "/tmp/drfx/BS02 Pack/records" "/tmp/drfx/BS60 Pack" "/tmp/upfx/Site Pack/Sub A" "/tmp/upfx/Site Pack/Sub B"
printf 'PRE-POUR INSPECTION\nPermit to pour F55\nSlump 70mm cubes taken\nSigned: J Smith 23/02/2026\n' > "/tmp/drfx/BS02 Pack/records/pre-pour form.txt"
printf 'DELIVERY TICKET no 1234\nC32/40 CEM I 6m3\n' > "/tmp/drfx/BS02 Pack/delivery ticket.txt"
cp "/tmp/drfx/BS02 Pack/delivery ticket.txt" "/tmp/drfx/BS02 Pack/delivery ticket copy.txt"
printf 'Cube test report BS EN 12390-3\n28 day 42.4 N/mm2\nCalibration certificate valid until 01/01/2025\n' > "/tmp/drfx/BS02 Pack/cube results.txt"
cp fx/test_drawing.pdf "/tmp/drfx/BS60 Pack/drawing.pdf"
(cd /tmp && printf 'ITP rev 01 inspection and test plan\n' > itp.txt && zip -q inner.zip itp.txt && mv inner.zip "/tmp/drfx/BS60 Pack/" && rm itp.txt)
(cd /tmp/drfx && zip -qr packs.zip "BS02 Pack" "BS60 Pack")
echo a > "/tmp/upfx/Site Pack/Sub A/a.txt"; echo b > "/tmp/upfx/Site Pack/Sub B/b.txt"; echo r > "/tmp/upfx/Site Pack/root.txt"
head -c 125829120 /dev/urandom > /tmp/upfx/big.bin
(cd /tmp/upfx && zip -qr pack.zip "Site Pack")
