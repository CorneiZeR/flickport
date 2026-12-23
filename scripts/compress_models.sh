#!/bin/sh
# Compresses the models written by prepare_models.py. Run it once after each rebuild:
# a second pass would encode the textures again.
set -e
cd "$(dirname "$0")/../src/models"
for name in view rifle; do
  npx -y @gltf-transform/cli webp "$name.glb" "$name.tmp.glb" --quality 88
  npx -y @gltf-transform/cli meshopt "$name.tmp.glb" "$name.glb" --level medium \
    --quantize-position 16 --quantize-normal 10 --quantize-texcoord 14
  rm "$name.tmp.glb"
done
