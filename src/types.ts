export type RegionId =
  | 'chemistry'
  | 'physics'
  | 'earth_space'
  | 'biology'
  | 'math_elementary'
  | 'math_prealgebra'
  | 'math_highschool'
  | 'history'
  | 'us_history'
  | 'civics_econ_geo'
  | 'ela_storybook'
  | 'ela_syntax'
  | 'ela_rhetoric'
  | 'fintech_cs_stem'
  | 'human_immune'
  | 'origin_ecology'
  | 'black_holes_space'
  | 'futurism_science'
  | 'cs_ai_engineering'
  | 'anatomy_astronomy_earth'
  | 'mind_society_media'
  | 'econ_science_history'
  | 'inner_solar_system'
  | 'outer_solar_system'
  | 'exoplanets_alien_worlds'
  | 'deep_cosmos_toe'
  | 'bronze_age_medieval'
  | 'global_medieval_empires'
  | 'early_modern_empires'
  | 'industrial_grand_strategy';

export type RegionCategoryId =
  | 'science'
  | 'math'
  | 'history'
  | 'ela'
  | 'kurzgesagt'
  | 'crashcourse'
  | 'astrum';

export interface RegionCategoryDef {
  id: RegionCategoryId;
  label: string;
  shortLabel: string;
  icon: string;
  accentColor: string;
  description: string;
}

export type GradeTier =
  | 'elementary'
  | 'middle'
  | 'high'
  | 'prek_k'
  | 'g1_g2'
  | 'g3'
  | 'g4'
  | 'g3_g4'
  | 'g5'
  | 'g6'
  | 'g7'
  | 'g8'
  | 'alg1'
  | 'geometry'
  | 'alg2'
  | 'precalc'
  | 'calculus'
  | 'ged_sat'
  | 'g5_ss'
  | 'g6_ss'
  | 'g7_ss'
  | 'g8_ss'
  | 'hs_ush'
  | 'hs_wh'
  | 'g4_g6_geo'
  | 'g7_g8_ss'
  | 'hs_civics'
  | 'hs_econ'
  | 'hs_geo'
  | 'g9_g12_ela'
  | 'ap_lang'
  | 'sat_act'
  | 'ged_rla'
  | 'fintech_lit'
  | 'cs_data'
  | 'ap_stats'
  | 'precalc_calc'
  | 'applied_stem'
  | 'test_prep_cap'
  | 'immune_system'
  | 'pathogens_diseases'
  | 'microbiology_genetics'
  | 'brain_senses'
  | 'human_body_organs'
  | 'ants_scale'
  | 'evolution_deeptime'
  | 'ocean_ecology'
  | 'human_mind_society'
  | 'earth_biosphere'
  | 'black_holes_stars'
  | 'megastructures_colonies'
  | 'alien_quantum'
  | 'cosmic_origins_moons'
  | 'defense_kardashev'
  | 'climate_nuclear'
  | 'ai_quantum_food'
  | 'biotech_resilience'
  | 'future_cities_grid'
  | 'materials_governance'
  | 'cs_hardware_net'
  | 'ai_ux_design'
  | 'mech_thermo_civil'
  | 'robotics_aero_green'
  | 'maker_systems_cap'
  | 'anatomy_physiology'
  | 'astronomy_cosmos'
  | 'geology_earth'
  | 'zoology_behavior'
  | 'sci_thinking_capstone'
  | 'cognition_psych'
  | 'sociology_civic'
  | 'philosophy_ethics'
  | 'linguistics_scripts'
  | 'media_capstone'
  | 'econ_markets'
  | 'business_leadership'
  | 'history_of_science'
  | 'theater_world_hist'
  | 'euro_black_capstone'
  | 'solar_inner_worlds'
  | 'mars_asteroids'
  | 'deep_space_nav'
  | 'propulsion_observatories'
  | 'fleet_capstone'
  | 'jovian_saturnian'
  | 'ice_giants_kuiper'
  | 'probes_cryovolcanism'
  | 'auroras_forensics'
  | 'grand_tour_capstone'
  | 'exoplanet_detection'
  | 'coronagraphs_chemistry'
  | 'astrobiology_seti'
  | 'alien_climates_skies'
  | 'microlensing_nurseries'
  | 'extreme_stars_bh'
  | 'cosmic_web_dark_energy'
  | 'quantum_relativity_toe'
  | 'dark_matter_dawn'
  | 'horizons_fleet_capstone'
  | 'bronze_near_east'
  | 'classical_greece_macedon'
  | 'rome_republic_empire'
  | 'silk_road_byzantium'
  | 'medieval_vikings_hanseatic'
  | 'mongol_steppe_song'
  | 'islamic_indian_ocean'
  | 'europe_hundred_years'
  | 'timurid_ming_africa'
  | 'americas_medieval_capstone'
  | 'gunpowder_empires_sail'
  | 'sengoku_imjin_westphalia'
  | 'qing_maratha_chronometers'
  | 'napoleonic_trafalgar_minard'
  | 'vienna_revolutions_steam'
  | 'steam_rail_wwi'
  | 'interwar_radar_wwii_supply'
  | 'pacific_normandy_coldwar'
  | 'space_trade_orbital'
  | 'humanitarian_grand_capstone';

export type DistrictId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type AccessoryKind =
  | 'goggles'
  | 'harbor_cap'
  | 'apothecary_hat'
  | 'chef_hat'
  | 'drone_antenna'
  | 'quantum_visor'
  | 'magnifying_visor'
  | 'periodic_scarf'
  | 'rover_dish'
  | 'concierge_cap'
  | 'crystal_wand'
  | 'tether_visor'
  | 'drafter_beret'
  | 'geometry_halo'
  | 'courier_cap'
  | 'smith_goggles'
  | 'inspector_cap'
  | 'reactor_helm'
  | 'railway_cap'
  | 'guild_crown'
  | 'detective_hat'
  | 'hard_hat'
  | 'mission_headset'
  | 'supervisor_cap'
  | 'process_visor'
  | 'astro_visor'
  | 'sub_helm'
  | 'aeronaut_goggles'
  | 'mars_visor'
  | 'scuba_mask'
  | 'barista_cap'
  | 'pharmacist_cap'
  | 'winter_beanie'
  | 'biologist_hat'
  | 'analyst_glasses'
  | 'bio_halo'
  | 'explorer_hat'
  | 'alpine_beanie'
  | 'cartographer_hat'
  | 'racer_helmet'
  | 'plant_headset'
  | 'spark_goggles'
  | 'marine_helmet'
  | 'designer_beret'
  | 'botanical_hat'
  | 'weaver_band'
  | 'archaeology_hat'
  | 'nuclear_visor'
  | 'pyro_glasses'
  | 'eco_cap'
  // Physics World role-themed accessories
  | 'toy_mallet'
  | 'safety_helmet'
  | 'studio_headphones'
  | 'wire_spool'
  | 'astronaut_visor'
  | 'aviator_goggles'
  | 'brass_spectacles'
  | 'whistle_cap'
  | 'loupe_glasses'
  | 'captain_helm'
  // Earth & Space World role-themed accessories
  | 'barometer_hat'
  | 'geologist_headlamp'
  | 'paleo_brush'
  | 'eclipse_glasses'
  | 'dive_mask'
  | 'ranger_hat'
  | 'volcano_visor'
  | 'eco_visor'
  // Biology & Life World role-themed accessories
  | 'botanist_sunhat'
  | 'microscope_goggles'
  | 'wildlife_binoculars'
  | 'stethoscope'
  | 'butterfly_net'
  | 'dna_visor'
  | 'lab_pipette'
  // Elementary Math & Number World role-themed accessories
  | 'stationmaster_cap'
  | 'ringmaster_hat'
  | 'frog_backpack'
  | 'watchmaker_loupe'
  | 'museum_beret'
  | 'pizza_toque'
  | 'origami_crown'
  | 'synth_visor'
  | 'nautical_cap'
  // Pre-Algebra & Middle Math World role-themed accessories
  | 'dye_apron'
  | 'caliper_goggles'
  | 'crane_hardhat'
  | 'radar_headset'
  | 'glassblower_visor'
  | 'cipher_monocle'
  | 'choreographer_visor'
  | 'zipline_helmet'
  // High School Math & Calculus World role-themed accessories
  | 'tactical_visor'
  | 'astronomer_hat'
  | 'metrology_goggles'
  | 'sound_headphones'
  | 'mission_control_headset'
  | 'pyro_visor'
  | 'surveyor_hat'
  | 'editorial_glasses'
  // Ancient & World History World role-themed accessories
  | 'reed_rod'
  | 'papyrus_scroll'
  | 'laurel_wreath'
  | 'jade_headdress'
  | 'turban_astrolabe'
  | 'feudal_tally'
  | 'printer_apron'
  | 'steam_tophat'
  | 'diplomat_hat'
  // U.S. History & Global Revolutions World role-themed accessories
  | 'colonial_tricorn'
  | 'ink_roller'
  | 'canal_lever'
  | 'rail_lantern'
  | 'ranger_badge'
  | 'nasa_headset'
  | 'tricolor_cockade'
  | 'treaty_portfolio'
  // Civics, Economics, Geography & Capstone World role-themed accessories
  | 'judge_gavel'
  | 'fact_loupe'
  | 'market_clipboard'
  | 'banker_spectacles'
  | 'cartographer_compass'
  | 'gis_tablet'
  | 'civic_hardhat'
  | 'mars_helmet'
  // Storybook Phonics, Grammar & Reading World (Region 11) role-themed accessories
  | 'bakery_toque'
  | 'lantern_goggles'
  | 'drum_major_shako'
  | 'telegraph_visor'
  | 'theater_clipboard'
  | 'press_badge_hat'
  | 'garden_sunhat'
  | 'detective_magnifier'
  // Syntax, Literary Analysis & Argument World (Region 12) role-themed accessories
  | 'archaeologist_brush'
  | 'locksmith_loupe'
  | 'typographer_apron'
  | 'theater_headphones'
  | 'bouncer_sunglasses'
  | 'telescope_lens'
  | 'red_pencil_visor'
  // High School Rhetoric, Literature & SAT/ACT World (Region 13) role-themed accessories
  | 'speechwriter_headset'
  | 'elizabethan_quill'
  | 'sat_stopwatch'
  | 'typographer_loupe'
  | 'socratic_mug'
  | 'dramaturg_remote'
  | 'investigative_press_pass'
  | 'flagship_dossier_crown'
  // Fintech, Code, Data & Applied STEM World (Region 14) role-themed accessories
  | 'fintech_tablet'
  | 'smoothie_apron'
  | 'circuit_goggles'
  | 'cipher_wheel'
  | 'data_visor'
  | 'pilot_headset'
  | 'drone_controller'
  | 'eco_hardhat'
  | 'pid_wrench'
  | 'mission_commander'
  // Human & Immune World (Region 15) role-themed accessories
  | 'macrophage_shield'
  | 'phage_visor'
  | 'microbe_pipette'
  | 'crispr_pipette'
  | 'synapse_lantern'
  | 'circadian_glasses'
  | 'bio_stethoscope'
  | 'dna_wrench'
  // Origin of Life, Evolution & Ecology World (Region 16) role-themed accessories
  | 'ant_magnifier'
  | 'fossil_brush'
  | 'deepsea_lantern'
  | 'honeybee_compass'
  | 'story_torch'
  | 'meaning_prism'
  | 'magma_thermometer'
  | 'biosphere_globe'
  // Black Holes & Space Megastructures World (Region 17) role-themed accessories
  | 'gravity_compass'
  | 'horizon_visor'
  | 'dyson_mirror'
  | 'venus_lantern'
  | 'antimatter_orb'
  | 'nebula_spectrometer'
  | 'dart_shield'
  | 'ligo_scope'
  // Futurism & Existential Science World (Region 18) role-themed accessories
  | 'solar_visor'
  | 'fusion_lantern'
  | 'qubit_prism'
  | 'farm_drone'
  | 'bio_sentinel'
  | 'geothermal_helm'
  | 'origami_keycard'
  | 'steward_crown'
  // CS, AI & Engineering World (Region 19) role-matched accessories
  | 'babbage_gear'
  | 'packet_visor'
  | 'neural_dial'
  | 'wind_wing'
  | 'cleanroom_helm'
  | 'fiber_wand'
  | 'eva_gold_visor'
  | 'soldering_drone'
  // Anatomy, Astronomy, Earth & Science World (Region 20) role-matched accessories
  | 'brass_microscope'
  | 'neuron_sparkler'
  | 'pocket_refractor'
  | 'rock_hammer'
  | 'wildlife_fossil_brush'
  | 'inquiry_lens'
  | 'bayesian_scale'
  | 'lunar_blueprint'
  // Mind, Society, Philosophy & Media World (Region 21) role-matched accessories
  | 'pavlov_bell'
  | 'gestalt_glasses'
  | 'civic_binoculars'
  | 'agora_scroll'
  | 'stoic_compass'
  | 'syntax_wand'
  | 'press_loupe'
  | 'civic_truth_compass'
  // Economics, Science History, Theater & World History World (Region 22) role-matched accessories
  | 'market_scale'
  | 'negotiation_pad'
  | 'wisdom_astrolabe'
  | 'photo51_slide'
  | 'wayang_puppet'
  | 'silkroad_compass'
  | 'gutenberg_block'
  | 'harlem_sax'
  // Inner Solar System & Robotic Missions World (Region 23) role-matched accessories
  | 'parker_shield'
  | 'apollo_radar'
  | 'ingenuity_controller'
  | 'bennu_sampler'
  | 'dsn_headset'
  | 'shackleton_beacon'
  | 'jwst_mirror'
  | 'dsoc_laser'
  // Outer Solar System, Moons & Kuiper Frontier World (Region 24) role-matched accessories
  | 'europa_radar'
  | 'ring_shepherd'
  | 'ice_giant_helm'
  | 'voyager_record'
  | 'plume_scoop'
  | 'star_sextant'
  | 'meteorite_loupe'
  | 'grand_tour_clipboard'
  // Exoplanets, Alien Worlds & Star Nurseries World (Region 25) role-matched accessories
  | 'transit_photometer'
  | 'jwst_hex_mirror'
  | 'starshade_petal'
  | 'seti_radio_dish'
  | 'spectral_prism_wand'
  | 'crimson_leaf_sample'
  | 'einstein_ring_lens'
  | 'exoplanet_dossier'
  // Deep Cosmos, Black Holes & Theory of Everything World (Region 26) role-matched accessories
  | 'pulsar_metronome'
  | 'eht_radio_dish'
  | 'laniakea_web_lens'
  | 'double_slit_laser'
  | 'icecube_lantern'
  | 'siren_wave_scope'
  | 'lisa_laser_pack'
  | 'toe_unification_badge'
  // Bronze Age, Classical Empires & Medieval Logistics World (Region 27) role-matched accessories
  | 'cuneiform_tablet'
  | 'greek_dividers'
  | 'roman_groma'
  | 'aqueduct_scroll'
  | 'silk_jade_seal'
  | 'byzantine_siphon'
  | 'viking_sunstone'
  | 'hanseatic_manifest'
  // Mongol Steppe, Islamic Golden Age & Global Medieval Empires World (Region 28) role-matched accessories
  | 'mongol_paiza'
  | 'baghdad_astrolabe'
  | 'typhoon_barometer'
  | 'heraldic_pennant'
  | 'ming_compass'
  | 'timbuktu_manuscript'
  | 'inca_quipu'
  | 'magna_carta_scroll'
  // Early Modern Empires, Age of Sail & Napoleonic Logistics World (Region 29) role-matched accessories
  | 'ottoman_sextant'
  | 'starfort_compass'
  | 'joseon_tidal_chart'
  | 'vauban_chain'
  | 'grand_canal_seal'
  | 'harrison_chronometer'
  | 'minard_scroll'
  | 'chappe_paddle'
  // Industrial Era Grand Strategy & Modern Systems World (Region 30) role-matched accessories
  | 'nightingale_rose_scroll'
  | 'trench_rail_lantern'
  | 'dowding_radar_rod'
  | 'liberty_welding_visor'
  | 'dday_barometer'
  | 'berlin_radar_wand'
  | 'saturn_v_checklist'
  | 'capstone_astrolabe';

export type BuildingAnimKind =
  | 'steam'
  | 'bobbing'
  | 'bubbles'
  | 'orbit'
  | 'sparkle'
  | 'neon'
  | 'smoke'
  | 'rocket'
  | 'fireworks'
  | 'waves'
  | 'snow'
  | 'flame'
  // Physics World kinetic details
  | 'windmill'
  | 'coaster'
  | 'oscilloscope'
  | 'prism'
  | 'turbine'
  | 'satellite'
  | 'pendulum'
  | 'spark'
  // Earth & Space World living details
  | 'hurricane'
  | 'magma'
  | 'planet_ring'
  | 'aurora'
  | 'tide'
  | 'rain_cloud'
  // Biology & Life World living details
  | 'dandelion'
  | 'butterfly'
  | 'organelle'
  | 'dna_helix'
  | 'reef_fish'
  | 'heartbeat'
  | 'stem_twinkle'
  // Elementary Math & Number World living details
  | 'toy_train'
  | 'circus_bear'
  | 'lily_frog'
  | 'pizza_dough'
  | 'clock_hands'
  | 'prism_beam'
  | 'schooner'
  // Pre-Algebra & Middle Math World living details
  | 'lighthouse_beam'
  | 'balance_crane'
  | 'origami_box'
  | 'cable_car'
  | 'neon_polygon'
  | 'molten_pour'
  // High School Math & Calculus World living details
  | 'ferris_wheel'
  | 'sine_wave'
  | 'polar_rose'
  | 'integral_water'
  | 'maglev_spark'
  | 'astrolabe_ring'
  | 'parabolic_arc'
  // Ancient & World History World living details
  | 'nilometer_wave'
  | 'trireme_sail'
  | 'calendar_wheel'
  | 'monsoon_wind'
  | 'steam_loco'
  | 'orbital_radar'
  // U.S. History & Global Revolutions World living details
  | 'liberty_bell'
  | 'waterwheel'
  | 'telegraph_pulse'
  | 'saturn_rocket'
  | 'khadi_loom'
  | 'vigil_candle'
  // Civics, Economics, Geography & Capstone World living details
  | 'justice_scales'
  | 'world_clock'
  | 'coin_loop'
  | 'light_rail'
  | 'mars_rover'
  | 'solar_pavilion'
  // Storybook Phonics, Grammar & Reading World (Region 11) living details
  | 'sound_wave'
  | 'magic_lantern'
  | 'verb_gears'
  | 'puppet_curtain'
  | 'floating_books'
  | 'comic_pop'
  | 'on_air_light'
  | 'bloom_garden'
  // Syntax, Literary Analysis & Argument World (Region 12) living details
  | 'etymology_glow'
  | 'monorail_glide'
  | 'stage_spotlight'
  | 'neon_stamp'
  | 'essay_elevator'
  | 'rhetoric_prism'
  | 'constellation_orbit'
  | 'press_roller'
  // High School Rhetoric, Literature & SAT/ACT World (Region 13) living details
  | 'triangle_dial'
  | 'globe_lantern'
  | 'exam_pulse'
  | 'hyphen_snap'
  | 'socratic_lamp'
  | 'stage_3d_beam'
  | 'news_ticker'
  | 'dossier_beacon'
  // Fintech, Code, Data & Applied STEM World (Region 14) living details
  | 'vault_ticker'
  | 'pcb_pulse'
  | 'bell_glow'
  | 'matrix_grid'
  | 'drone_sync'
  | 'wind_rotor'
  | 'orbit_scan'
  | 'capstone_holo'
  // Human & Immune World (Region 15) living details
  | 'cytokine_flare'
  | 'phage_hover'
  | 'microbe_bob'
  | 'crispr_helix'
  | 'synapse_spark'
  | 'circadian_dial'
  | 'valve_pulse'
  | 'dna_repair_bot'
  // Origin of Life, Evolution & Ecology World (Region 16) living details
  | 'ant_trail'
  | 'vent_bubbles'
  | 'mycelium_pulse'
  | 'bee_waggle'
  | 'neural_prism'
  | 'trust_orbit'
  | 'coriolis_spin'
  | 'aurora_ribbon'
  // Black Holes & Space Megastructures World (Region 17) living details
  | 'accretion_swirl'
  | 'vacuum_bubble'
  | 'dyson_hex'
  | 'habitat_spin'
  | 'wormhole_ring'
  | 'diamond_rain'
  | 'dart_probe'
  | 'ligo_beam'
  // Futurism & Existential Science World (Region 18) living details
  | 'solar_turbine'
  | 'tokamak_ring'
  | 'qubit_chandelier'
  | 'aeroponic_glow'
  | 'biosensor_ring'
  | 'maglev_pod'
  | 'origami_mirror'
  | 'lily_pulse'
  // CS, AI & Engineering World (Region 19) living details
  | 'babbage_gears'
  | 'packet_zoom'
  | 'neural_web'
  | 'bernoulli_wing'
  | 'wafer_uv'
  | 'robot_arm'
  | 'betz_turbine'
  | 'quadcopter_hover'
  // Anatomy, Astronomy, Earth & Science World (Region 20) living details
  | 'axon_wave'
  | 'heart_valve'
  | 'orrery_spin'
  | 'strata_crystal'
  | 'sonar_ripple'
  | 'falsify_stamp'
  | 'bayes_balance'
  | 'lunar_beacon'
  // Mind, Society, Philosophy & Media World (Region 21) living details
  | 'pavlov_ring'
  | 'gestalt_flip'
  | 'network_bridge'
  | 'agora_plank'
  | 'stoic_dial'
  | 'syntax_mobile'
  | 'news_lens'
  | 'sleep_wave'
  // Economics, Science History, Theater & World History World (Region 22) living details
  | 'supply_seesaw'
  | 'pitch_spotlight'
  | 'astrolabe_orbit'
  | 'xray_helix'
  | 'puppet_lantern'
  | 'monsoon_dhow'
  | 'press_stamp'
  | 'jazz_marquee'
  // Inner Solar System & Robotic Missions World (Region 23) living details
  | 'solar_corona'
  | 'lunar_orbit'
  | 'mars_rotor'
  | 'comet_plume'
  | 'dsn_dish'
  | 'defense_radar'
  | 'jwst_hex'
  | 'laser_beam'
  // Outer Solar System, Moons & Kuiper Frontier World (Region 24) living details
  | 'jovian_storm'
  | 'saturn_hexagon'
  | 'ice_giant_tilt'
  | 'voyager_dish'
  | 'cryo_geyser'
  | 'aurora_curtain'
  | 'horseshoe_orbit'
  | 'grand_tour_fleet'
  // Exoplanets, Alien Worlds & Star Nurseries World (Region 25) living details
  | 'transit_dip'
  | 'super_ring'
  | 'starshade_flower'
  | 'seti_waterfall'
  | 'spectral_barcode'
  | 'crimson_flora'
  | 'einstein_ring'
  | 'nebula_pillar'
  // Deep Cosmos, Black Holes & Theory of Everything World (Region 26) living details
  | 'pulsar_lighthouse'
  | 'm87_accretion_ring'
  | 'laniakea_filament'
  | 'double_slit_wave'
  | 'icecube_cherenkov'
  | 'kilonova_ripple'
  | 'cosmic_horizon_dial'
  | 'cosmic_scale_spiral'
  // Bronze Age, Classical Empires & Medieval Logistics World (Region 27) living details
  | 'bronze_trade_galley'
  | 'unit_block_parade'
  | 'corvus_trireme'
  | 'aqueduct_arches'
  | 'camel_caravan_wind'
  | 'bosphorus_beacon'
  | 'viking_longship_prow'
  | 'hanseatic_cog_sail'
  // Mongol Steppe, Islamic Golden Age & Global Medieval Empires World (Region 28) living details
  | 'yam_courier_post'
  | 'angkor_water_baray'
  | 'hakata_typhoon_swirl'
  | 'hussite_wagon_fort'
  | 'ming_treasure_sail'
  | 'swahili_dhow_sail'
  | 'inca_chinampa_terrace'
  | 'venetian_galley_hull'
  // Early Modern Empires, Age of Sail & Napoleonic Logistics World (Region 29) living details
  | 'danube_pontoon'
  | 'starfort_bastion'
  | 'turtle_ship_prow'
  | 'vauban_zigzag'
  | 'qing_grain_barge'
  | 'marine_chronometer'
  | 'minard_ribbon'
  | 'chappe_semaphore'
  // Industrial Era Grand Strategy & Modern Systems World (Region 30) living details
  | 'nightingale_rose_dial'
  | 'trench_rail_switch'
  | 'dowding_radar_sweep'
  | 'liberty_gantry_crane'
  | 'mulberry_caisson_wave'
  | 'berlin_airlift_corridor'
  | 'saturn_v_gantry'
  | 'capstone_globe_dome';

export interface DistrictDef {
  id: DistrictId;
  name: string;
  shortName: string;
  icon: string;
  appearance: string;
  startX: number;
  endX: number;
  accentColor: string;
  pillColor: string;
  groundColor: number;
  groundStripeColor: number;
  roadColor: number;
  hillColor: number;
  waterColor: number;
  isNight: boolean;
  rewardHatId: string;
  rewardHatName: string;
  rewardHatDesc: string;
}

export interface SpaceDef {
  id: number;
  districtId: DistrictId;
  title: string;
  shortTitle: string;
  url: string;
  pending?: boolean;
  skillBadge: string;
  gradeLabel: string;
  gradeTiers: GradeTier[];
  playerDescription: string;
  concept: string;
  accentColor: string;
  roofColor: string;
  wallColor: string;
  accessory: AccessoryKind;
  animKind: BuildingAnimKind;
  stickerEmoji: string;
  worldX: number;
  worldY: number;
}

export interface RareHatDef {
  id: string;
  regionId?: RegionId;
  districtId: DistrictId;
  name: string;
  description: string;
  color: string;
  accent: string;
  icon: string;
}

export interface RegionDef {
  id: RegionId;
  regionNumber: number;
  category: RegionCategoryId;
  code: string;
  subjectLabel: string;
  name: string;
  shortName: string;
  icon: string;
  accentColor: string;
  worldWidth: number;
  worldHeight: number;
  nightTransitionX: number;
  stickerStampIcon: string;
  stickerStampText: string;
  spaceIdPad: number;
  districts: DistrictDef[];
  spaces: SpaceDef[];
  rareHats: RareHatDef[];
}

export interface AvatarConfig {
  presetId: string;
  name: string;
  skinColor: string;
  hairColor: string;
  hairStyle: 'bob' | 'curly' | 'spiky' | 'pigtails';
  coatColor: string;
  shirtColor: string;
  equippedRareHat: string | null;
}

export interface RegionProgressState {
  visitedSpaces: number[];
  unlockedHats: string[];
  lastDistrictId: DistrictId;
  lastCameraX: number;
  lastCameraY: number;
  lastZoom: number;
}

export interface SaveData {
  schemaVersion: number;
  activeRegion: RegionId;
  regions: Record<RegionId, RegionProgressState>;
  avatar: AvatarConfig;
  tutorialSeen: boolean;
  muted: boolean;
}

export type MasterPassportTab = 'regions' | 'stickers' | 'outfits';

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    activeRegion: RegionId;
    score: number;
    visitedCount: number;
    totalSpaces: number;
    totalVisitedAllRegions: number;
    activeDistrict: DistrictId;
    selectedSpaceId: number | null;
    iframeOpen: boolean;
    atlasOpen?: boolean;
    masterPassportOpen?: boolean;
    player: { x: number; y: number; dragging: boolean };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  jumpToDistrict(districtId: DistrictId): void;
  openSpace(spaceId: number): void;
  switchRegion(regionId: RegionId): void;
  openAtlas?(): void;
  closeAtlas?(): void;
  openMasterPassport?(tab?: MasterPassportTab): void;
  closeMasterPassport?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
