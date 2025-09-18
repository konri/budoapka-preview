Houstrac mobile 

troubleshooting 

* installing pods in iOS 

need to add additional configuration for Podfile which expo is not automatically adding: 

```use_frameworks! :linkage => :static```

between: 

```
target 'housetracmobile' do
  use_expo_modules!
  config = use_native_modules!

  use_frameworks! :linkage => podfile_properties['ios.useFrameworks'].to_sym if podfile_properties['ios.useFrameworks']
  use_frameworks! :linkage => ENV['USE_FRAMEWORKS'].to_sym if ENV['USE_FRAMEWORKS']
  
  // here ---
  use_frameworks! :linkage => :static
  // here ---

  use_react_native!(
    :path => config[:reactNativePath],
    :hermes_enabled => podfile_properties['expo.jsEngine'] == nil || podfile_properties['expo.jsEngine'] == 'hermes',
    # An absolute path to your application root.
    :app_path => "#{Pod::Config.instance.installation_root}/..",
    # Note that if you have use_frameworks! enabled, Flipper will not work if enabled
    :flipper_configuration => flipper_config
  )
```

* building for ios: `PhaseScriptExecution [CP-User]\ [Hermes]\ Replace\ Hermes\ for\ the\ right\ configuration,\ if\ needed /Users/kwiduch/Library/Developer/Xcode/DerivedData/housetracmobile-gloemgpveqvokgbrtzvjxqlcwrun/Build/Intermediates.noindex/Pods.build/Debug-iphonesimulator/hermes-engine.build/Script-46EB2E0002D4E0.sh (in target 'hermes-engine' from project 'Pods')`

Temporary solution is to run `rm ./ios/.xcode.env.local`, description [here](https://stackoverflow.com/questions/77926738/react-native-ios-xcode-build-error-cp-user-hermes-replace-hermes-for-the-r).

