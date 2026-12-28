# De brede nachtweg achter de website, uit hetzelfde rekenscript als de app
# (PidLane/ontwerp/scene.py): geen foto, geen licentie. Nodig: numpy, Pillow.
#   python3 tools/weg.py licht|donker      (± een minuut per beeld)
# pl.js laat er lichten over rijden met dezelfde kijkhoek: verander je hier de
# horizon (675/1350) of f (1400/2400), pas dan WEG.breed in pl.js aan.
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', '..', 'PidLane', 'ontwerp'))
import scene
wat = sys.argv[1]
b = scene.scene(2400, 1350, 675, 1400, 7.5, 'bocht', wat == 'licht').resize((1920, 1080), 3)
b.save(os.path.join(HIER, '..', 'img', 'weg', wat + '-breed.webp'), quality=80, method=6)
