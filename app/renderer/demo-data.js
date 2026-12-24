window.YANDEX_HOME_DEMO_DATA = {
  status: 'ok',
  households: [{ id: 'home-1', name: 'Мой дом' }],
  rooms: [
    { id: 'living', name: 'Гостиная', household_id: 'home-1', devices: ['lamp-main', 'station', 'tv', 'climate-sensor'] },
    { id: 'bedroom', name: 'Спальня', household_id: 'home-1', devices: ['lamp-bed', 'curtains', 'humidifier', 'station-mini'] },
    { id: 'kitchen', name: 'Кухня', household_id: 'home-1', devices: ['kettle', 'socket-coffee', 'leak-sensor'] },
    { id: 'hall', name: 'Прихожая', household_id: 'home-1', devices: ['vacuum', 'motion-sensor'] },
  ],
  groups: [
    {
      id: 'group-light', name: 'Верхний свет', aliases: ['Люстра'], household_id: 'home-1', type: 'devices.types.light',
      devices: ['lamp-main', 'lamp-bed'],
      capabilities: [
        { type: 'devices.capabilities.on_off', parameters: { split: false }, state: { instance: 'on', value: true } },
        { type: 'devices.capabilities.range', parameters: { instance: 'brightness', unit: 'unit.percent', random_access: true, range: { min: 1, max: 100, precision: 1 } }, state: { instance: 'brightness', value: 76 } },
        { type: 'devices.capabilities.color_setting', parameters: { color_model: 'rgb', temperature_k: { min: 1700, max: 6500 }, color_scene: { scenes: [{ id: 'sunrise' }, { id: 'sunset' }, { id: 'movie' }] } }, state: { instance: 'temperature_k', value: 3400 } },
      ],
      properties: [],
    },
  ],
  scenarios: [
    { id: 'morning', name: 'Доброе утро', is_active: true },
    { id: 'evening', name: 'Вечерний свет', is_active: true },
    { id: 'away', name: 'Я ухожу', is_active: true },
    { id: 'movie', name: 'Кино', is_active: true },
    { id: 'cleaning', name: 'Уборка', is_active: false },
  ],
  devices: [
    {
      id: 'lamp-main', name: 'Люстра', aliases: ['Верхний свет'], type: 'devices.types.light', household_id: 'home-1', room: 'living', groups: ['group-light'],
      capabilities: [
        { type: 'devices.capabilities.on_off', state: { instance: 'on', value: true } },
        { type: 'devices.capabilities.range', parameters: { instance: 'brightness', unit: 'unit.percent', random_access: true, range: { min: 1, max: 100, precision: 1 } }, state: { instance: 'brightness', value: 82 } },
        { type: 'devices.capabilities.color_setting', parameters: { color_model: 'rgb', temperature_k: { min: 1700, max: 6500 }, color_scene: { scenes: [{ id: 'sunrise' }, { id: 'sunset' }, { id: 'movie' }, { id: 'party' }] } }, state: { instance: 'rgb', value: 16755266 } },
      ], properties: [],
    },
    {
      id: 'station', name: 'Яндекс Станция', aliases: [], type: 'devices.types.smart_speaker.yandex.station', household_id: 'home-1', room: 'living', groups: [],
      capabilities: [
        { type: 'devices.capabilities.range', parameters: { instance: 'volume', unit: 'unit.percent', random_access: true, range: { min: 0, max: 100, precision: 1 } }, state: { instance: 'volume', value: 34 } },
        { type: 'devices.capabilities.toggle', parameters: { instance: 'mute' }, state: { instance: 'mute', value: false } },
      ], properties: [],
    },
    {
      id: 'station-mini', name: 'Станция Мини', aliases: [], type: 'devices.types.smart_speaker.yandex.station.mini', household_id: 'home-1', room: 'bedroom', groups: [],
      capabilities: [
        { type: 'devices.capabilities.range', parameters: { instance: 'volume', unit: 'unit.percent', random_access: true, range: { min: 0, max: 100, precision: 1 } }, state: { instance: 'volume', value: 22 } },
      ], properties: [],
    },
    {
      id: 'tv', name: 'Телевизор', aliases: [], type: 'devices.types.media_device.tv', household_id: 'home-1', room: 'living', groups: [],
      capabilities: [
        { type: 'devices.capabilities.on_off', state: { instance: 'on', value: false } },
        { type: 'devices.capabilities.range', parameters: { instance: 'volume', unit: 'unit.percent', random_access: true, range: { min: 0, max: 100, precision: 1 } }, state: { instance: 'volume', value: 18 } },
        { type: 'devices.capabilities.range', parameters: { instance: 'channel', random_access: true, range: { min: 1, max: 999, precision: 1 } }, state: { instance: 'channel', value: 12 } },
      ], properties: [],
    },
    {
      id: 'climate-sensor', name: 'Климат в гостиной', aliases: [], type: 'devices.types.sensor.climate', household_id: 'home-1', room: 'living', groups: [], capabilities: [],
      properties: [
        { type: 'devices.properties.float', parameters: { instance: 'temperature', unit: 'unit.temperature.celsius' }, state: { instance: 'temperature', value: 23.4 } },
        { type: 'devices.properties.float', parameters: { instance: 'humidity', unit: 'unit.percent' }, state: { instance: 'humidity', value: 46 } },
        { type: 'devices.properties.float', parameters: { instance: 'battery_level', unit: 'unit.percent' }, state: { instance: 'battery_level', value: 88 } },
      ],
    },
    {
      id: 'lamp-bed', name: 'Торшер у кровати', aliases: [], type: 'devices.types.light', household_id: 'home-1', room: 'bedroom', groups: ['group-light'],
      capabilities: [
        { type: 'devices.capabilities.on_off', state: { instance: 'on', value: true } },
        { type: 'devices.capabilities.range', parameters: { instance: 'brightness', unit: 'unit.percent', random_access: true, range: { min: 1, max: 100, precision: 1 } }, state: { instance: 'brightness', value: 42 } },
        { type: 'devices.capabilities.color_setting', parameters: { color_model: 'hsv', temperature_k: { min: 2200, max: 6500 } }, state: { instance: 'temperature_k', value: 2700 } },
      ], properties: [],
    },
    {
      id: 'curtains', name: 'Шторы', aliases: [], type: 'devices.types.openable.curtain', household_id: 'home-1', room: 'bedroom', groups: [],
      capabilities: [
        { type: 'devices.capabilities.on_off', state: { instance: 'on', value: true } },
        { type: 'devices.capabilities.range', parameters: { instance: 'open', unit: 'unit.percent', random_access: true, range: { min: 0, max: 100, precision: 1 } }, state: { instance: 'open', value: 68 } },
      ], properties: [],
    },
    {
      id: 'humidifier', name: 'Увлажнитель', aliases: [], type: 'devices.types.humidifier', household_id: 'home-1', room: 'bedroom', groups: [],
      capabilities: [
        { type: 'devices.capabilities.on_off', state: { instance: 'on', value: true } },
        { type: 'devices.capabilities.range', parameters: { instance: 'humidity', unit: 'unit.percent', random_access: true, range: { min: 30, max: 80, precision: 1 } }, state: { instance: 'humidity', value: 55 } },
        { type: 'devices.capabilities.mode', parameters: { instance: 'work_speed', modes: [{ value: 'quiet' }, { value: 'auto' }, { value: 'turbo' }] }, state: { instance: 'work_speed', value: 'auto' } },
      ],
      properties: [{ type: 'devices.properties.float', parameters: { instance: 'humidity', unit: 'unit.percent' }, state: { instance: 'humidity', value: 48 } }],
    },
    {
      id: 'kettle', name: 'Чайник', aliases: [], type: 'devices.types.cooking.kettle', household_id: 'home-1', room: 'kitchen', groups: [],
      capabilities: [
        { type: 'devices.capabilities.on_off', state: { instance: 'on', value: false } },
        { type: 'devices.capabilities.range', parameters: { instance: 'temperature', unit: 'unit.temperature.celsius', random_access: true, range: { min: 40, max: 100, precision: 1 } }, state: { instance: 'temperature', value: 90 } },
        { type: 'devices.capabilities.toggle', parameters: { instance: 'keep_warm' }, state: { instance: 'keep_warm', value: true } },
      ],
      properties: [{ type: 'devices.properties.float', parameters: { instance: 'temperature', unit: 'unit.temperature.celsius' }, state: { instance: 'temperature', value: 64 } }],
    },
    {
      id: 'socket-coffee', name: 'Розетка кофемашины', aliases: [], type: 'devices.types.socket', household_id: 'home-1', room: 'kitchen', groups: [],
      capabilities: [{ type: 'devices.capabilities.on_off', state: { instance: 'on', value: true } }],
      properties: [
        { type: 'devices.properties.float', parameters: { instance: 'power', unit: 'unit.watt' }, state: { instance: 'power', value: 12.6 } },
        { type: 'devices.properties.float', parameters: { instance: 'voltage', unit: 'unit.volt' }, state: { instance: 'voltage', value: 228 } },
      ],
    },
    {
      id: 'leak-sensor', name: 'Датчик протечки', aliases: [], type: 'devices.types.sensor', household_id: 'home-1', room: 'kitchen', groups: [], capabilities: [],
      properties: [
        { type: 'devices.properties.event', parameters: { instance: 'water_leak', events: [{ value: 'dry' }, { value: 'leak' }] }, state: { instance: 'water_leak', value: 'dry' } },
        { type: 'devices.properties.float', parameters: { instance: 'battery_level', unit: 'unit.percent' }, state: { instance: 'battery_level', value: 94 } },
      ],
    },
    {
      id: 'vacuum', name: 'Робот-пылесос', aliases: [], type: 'devices.types.vacuum_cleaner', household_id: 'home-1', room: 'hall', groups: [],
      capabilities: [
        { type: 'devices.capabilities.on_off', state: { instance: 'on', value: false } },
        { type: 'devices.capabilities.toggle', parameters: { instance: 'pause' }, state: { instance: 'pause', value: false } },
        { type: 'devices.capabilities.mode', parameters: { instance: 'cleanup_mode', modes: [{ value: 'auto' }, { value: 'quiet' }, { value: 'turbo' }] }, state: { instance: 'cleanup_mode', value: 'auto' } },
      ],
      properties: [{ type: 'devices.properties.float', parameters: { instance: 'battery_level', unit: 'unit.percent' }, state: { instance: 'battery_level', value: 76 } }],
    },
    {
      id: 'motion-sensor', name: 'Датчик движения', aliases: [], type: 'devices.types.sensor.motion', household_id: 'home-1', room: 'hall', groups: [], capabilities: [],
      properties: [
        { type: 'devices.properties.event', parameters: { instance: 'motion', events: [{ value: 'detected' }, { value: 'not_detected' }] }, state: { instance: 'motion', value: 'not_detected' } },
        { type: 'devices.properties.float', parameters: { instance: 'illumination', unit: 'unit.illumination.lux' }, state: { instance: 'illumination', value: 128 } },
      ],
    },
  ],
};
