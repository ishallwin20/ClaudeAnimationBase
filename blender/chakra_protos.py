# chakra_protos.py: the army's cast for ad 169 (rk/vyuha.py), built once: Blender -b --factory-startup -P blender/chakra_protos.py
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rk import core, vyuha as Y
core.setup(1); Y.build_protos(os.path.join(core.ROOT, 'out/vyuha_bl/protos.blend'), core.A['only'].split(',') if 'only' in core.A else None)
