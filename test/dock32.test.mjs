import test from 'node:test'
import assert from 'node:assert/strict'
import { prismBindingProblem, dockPlacement, prismSettingsSearch, prismSettingIndex } from '../src/client/dock-tools.js'
import { normalizeConfig } from '../src/shared/config-schema.js'

test('bilingual Dock search resolves stable destinations, not just section names', () => {
  const index = prismSettingIndex([{id:'workbench',labelKey:'dockTabWorkbench'},{id:'system',labelKey:'dockTabSystem'}])
  for (const term of ['阈值','threshold','75 context']) {
    assert.equal(prismSettingsSearch(index,term)[0].key,'lblContextGuardThreshold')
  }
  assert.equal(prismSettingsSearch(index,'改键')[0].key,'shortcutPanelLabel')
  assert.equal(prismSettingsSearch(index,'cache speed')[0].key,'lblTelemetryOrder')
  assert.equal(prismSettingsSearch(index,'absent404').length,0)
})
test('placement respects width limits, short windows and native sidebar', () => {
  assert.equal(dockPlacement(520,1440,650,false),520)
  assert.equal(dockPlacement(560,1000,650,false),440)
  assert.equal(dockPlacement(520,1440,650,true),0)
  assert.equal(dockPlacement(520,720,650,false),0)
  assert.equal(dockPlacement(520,1200,350,false),0)
  assert.equal(normalizeConfig({studioWidth:900}).studioWidth,480)
})
test('restoring shortcut defaults cannot silently create duplicate actions', () => {
  assert.equal(prismBindingProblem('panelShortcut','ctrl+alt+o',{toggleShortcut:'CTRL+ALT+O'}),'shortcutConflict')
  assert.equal(prismBindingProblem('toggleShortcut','ctrl+alt+shift+x',{panelShortcut:'ctrl+alt+shift+p'}),'')
})
