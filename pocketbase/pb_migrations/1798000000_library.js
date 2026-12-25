migrate((app) => {
    const users = app.findCollectionByNameOrId('users');
    users.fields.getByName('password').min = 6;
    app.save(users);

    const owner = '@request.auth.id != "" && user_id = @request.auth.id';
    const rules = {
        listRule: owner,
        viewRule: owner,
        createRule: '@request.auth.id != "" && @request.body.user_id = @request.auth.id',
        updateRule: owner + ' && @request.body.user_id:changed = false',
        deleteRule: owner,
    };

    const user = {
        name: 'user_id',
        type: 'relation',
        collectionId: users.id,
        required: true,
        cascadeDelete: true,
        maxSelect: 1,
    };

    const image = {
        type: 'file',
        maxSelect: 1,
        maxSize: 5242880,
        mimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    };

    const presentations = new Collection({
        type: 'base',
        name: 'presentations',
        ...rules,
        fields: [
            user,
            { name: 'name', type: 'text', required: true, min: 1, max: 200 },
            { name: 'data', type: 'json', required: true, maxSize: 5242880 },
            { name: 'thumbnail', ...image },
            { name: 'created', type: 'autodate', onCreate: true },
            { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
    });
    app.save(presentations);

    const images = new Collection({
        type: 'base',
        name: 'images',
        ...rules,
        fields: [user, { name: 'file', required: true, ...image }],
    });
    app.save(images);
});